import express from 'express';
import { authenticateToken } from '../middleware/auth';
import { UserService } from '../services/userService';
import { UserInteractionService } from '../services/userInteractionService';

const router = express.Router();

// Get potential matches for discovery
router.get('/discovery', authenticateToken, async (req: any, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const currentUser = await UserService.findById(req.user.id);
    if (!currentUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get users the current user has already interacted with
    const interactedUserIds = await UserInteractionService.getInteractedUserIds(req.user.id);
    interactedUserIds.push(req.user.id); // Exclude self

    // Get nearby users
    const location = UserService.pointToCoordinates(currentUser.location);
    const nearbyUsers = await UserService.findNearby(
      location,
      currentUser.preferences.maxDistance,
      req.user.id,
      currentUser.preferences.ageRange,
      parseInt(limit as string) * 3 // Get more to filter
    );

    // Filter out interacted users and apply age range
    const filteredUsers = nearbyUsers
      .filter(user => {
        if (interactedUserIds.includes(user.id)) return false;
        if (user.age < currentUser.preferences.ageRange.min) return false;
        if (user.age > currentUser.preferences.ageRange.max) return false;
        return true;
      })
      .slice(skip, skip + parseInt(limit as string));

    // Format users with prompts for Hinge-style display
    const currentUserLocation = UserService.pointToCoordinates(currentUser.location);
    const usersWithPrompts = await Promise.all(
      filteredUsers.map(user => UserService.formatUserWithPrompts(user, currentUserLocation))
    );

    res.json({
      users: usersWithPrompts,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total: filteredUsers.length,
        pages: Math.ceil(filteredUsers.length / parseInt(limit as string))
      }
    });
  } catch (error) {
    console.error('Discovery error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get user profile by ID
router.get('/:userId', authenticateToken, async (req: any, res) => {
  try {
    const { userId } = req.params;

    const user = await UserService.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user: UserService.formatUser(user) });
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router; 