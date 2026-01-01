import express from 'express';
import { authenticateToken } from '../middleware/auth';
import { UserInteractionService } from '../services/userInteractionService';
import { MatchService } from '../services/matchService';
import { ConversationService } from '../services/conversationService';
import { UserService } from '../services/userService';

const router = express.Router();

// Like, pass, or superlike a user
router.post('/interact', authenticateToken, async (req: any, res) => {
  try {
    const { recipientId, interactionType, elementType, elementId } = req.body;

    if (!['like', 'pass', 'superlike'].includes(interactionType)) {
      return res.status(400).json({ message: 'Invalid interaction type' });
    }

    // Validate element-specific like parameters
    if (elementType && !['photo', 'prompt'].includes(elementType)) {
      return res.status(400).json({ message: 'Invalid element type. Must be "photo" or "prompt"' });
    }
    if (elementType && !elementId) {
      return res.status(400).json({ message: 'elementId is required when elementType is provided' });
    }

    // Check if interaction already exists
    const existingInteraction = await UserInteractionService.getInteraction(
      req.user.id,
      recipientId
    );

    // For element-specific likes, we still create/update the profile-level interaction
    // Element-specific likes are treated as profile likes (like Hinge)
    if (existingInteraction) {
      // If it's a pass, don't allow changing to like
      if (existingInteraction.interaction_type === 'pass' && interactionType !== 'pass') {
        return res.status(400).json({ message: 'Cannot change pass to like. Please pass first.' });
      }
      // If already liked/superliked and trying to like again, just return success
      if (['like', 'superlike'].includes(existingInteraction.interaction_type) && 
          ['like', 'superlike'].includes(interactionType)) {
        return res.json({ 
          message: 'Interaction recorded',
          elementType,
          elementId 
        });
      }
    }

    // Create or update interaction
    if (!existingInteraction) {
      await UserInteractionService.create(req.user.id, recipientId, interactionType);
    }

    // NOTE: Likes no longer create matches automatically
    // Only accepted gifts create matches (see /gifts/:id/accept endpoint)

    res.json({ 
      message: 'Interaction recorded',
      elementType,
      elementId 
    });
  } catch (error: any) {
    console.error('Interaction error:', error);
    if (error.message === 'Interaction already exists') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get user's matches
router.get('/', authenticateToken, async (req: any, res) => {
  try {
    const matches = await MatchService.getMatches(req.user.id);

    // Populate user data for each match
    const matchesWithUsers = await Promise.all(
      matches.map(async (match) => {
        const userIds = match.users.filter(id => id !== req.user.id);
        const otherUser = userIds.length > 0 ? await UserService.findById(userIds[0]) : null;
        
        return {
          id: match.id,
          matchedAt: match.matched_at,
          matchedVia: match.matched_via,
          conversationId: match.conversation_id,
          user: otherUser ? UserService.formatUser(otherUser) : null,
        };
      })
    );

    res.json({ matches: matchesWithUsers });
  } catch (error) {
    console.error('Get matches error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get user's likes (people who liked them)
router.get('/likes', authenticateToken, async (req: any, res) => {
  try {
    const likes = await UserInteractionService.getByRecipient(req.user.id, 'like');
    const superlikes = await UserInteractionService.getByRecipient(req.user.id, 'superlike');
    const allLikes = [...likes, ...superlikes];

    // Populate sender data
    const likesWithUsers = await Promise.all(
      allLikes.map(async (interaction) => {
        const sender = await UserService.findById(interaction.sender_id);
        return {
          id: interaction.id,
          interactionType: interaction.interaction_type,
          createdAt: interaction.created_at,
          sender: sender ? UserService.formatUser(sender) : null,
        };
      })
    );

    res.json({ likes: likesWithUsers });
  } catch (error) {
    console.error('Get likes error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router; 