import express from 'express';
import { authenticateToken } from '../middleware/auth';
import { LikeService } from '../services/likeService';
import { UserService } from '../services/userService';

const router = express.Router();

// Create a like (not a match, just a signal)
router.post('/', authenticateToken, async (req: any, res) => {
  try {
    const { profileId, cardId, cardType, note } = req.body;

    if (!profileId) {
      return res.status(400).json({ message: 'profileId is required' });
    }

    const like = await LikeService.createLike(
      req.user.id,
      profileId,
      cardId,
      cardType,
      note
    );

    res.json({
      success: true,
      likeId: like.id,
      like,
    });
  } catch (error: any) {
    console.error('Create like error:', error);
    if (error.message === 'Interaction already exists') {
      return res.status(400).json({ message: 'Already liked this profile' });
    }
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get inbound likes (likes received by current user)
router.get('/inbound', authenticateToken, async (req: any, res) => {
  try {
    const likes = await LikeService.getInboundLikes(req.user.id);

    // Populate sender data
    const likesWithSenders = await Promise.all(
      likes.map(async (like) => {
        const sender = await UserService.findById(like.senderId);
        return {
          id: like.id,
          sender: sender ? UserService.formatUser(sender) : null,
          cardId: like.cardId,
          cardType: like.cardType,
          note: like.note,
          createdAt: like.createdAt,
        };
      })
    );

    res.json({ likes: likesWithSenders });
  } catch (error) {
    console.error('Get inbound likes error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;

