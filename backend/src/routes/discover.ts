import express from 'express';
import { authenticateToken } from '../middleware/auth';
import { UserService } from '../services/userService';
import { UserInteractionService } from '../services/userInteractionService';

const router = express.Router();

// Get discovery feed with cursor-based pagination
router.get('/', authenticateToken, async (req: any, res) => {
  try {
    // Test mode: Set ENABLE_TEST_MODE=true in .env to always show all profiles (bypasses all filters)
    // Check at request time to ensure env variable is loaded
    const TEST_MODE = process.env.ENABLE_TEST_MODE === 'true';
    
    const { cursor, limit = 10 } = req.query;
    const limitNum = parseInt(limit as string);

    const currentUser = await UserService.findById(req.user.id);
    if (!currentUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    let filteredUsers: any[];

    if (TEST_MODE) {
      // TEST MODE: Return all profiles regardless of interactions, distance, age, or preferences
      console.log('🧪 TEST MODE ENABLED: Returning all profiles (bypassing filters)');
      console.log('🧪 ENABLE_TEST_MODE env value:', process.env.ENABLE_TEST_MODE);
      const allUsers = await UserService.findAllForTesting(req.user.id);
      console.log('🧪 Found', allUsers.length, 'users for testing');
      
      // If cursor provided, skip to that point
      let startIndex = 0;
      if (cursor) {
        const cursorIndex = allUsers.findIndex(u => u.id === cursor);
        if (cursorIndex >= 0) {
          startIndex = cursorIndex + 1;
        }
      }

      filteredUsers = allUsers.slice(startIndex, startIndex + limitNum);
    } else {
      // PRODUCTION MODE: Normal filtering logic
      console.log('🔒 PRODUCTION MODE: Using normal filters. ENABLE_TEST_MODE=', process.env.ENABLE_TEST_MODE);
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
        limitNum * 3 // Get more to filter
      );

      // Filter out interacted users and apply age range
      let filtered = nearbyUsers.filter(user => {
        if (interactedUserIds.includes(user.id)) return false;
        if (user.age < currentUser.preferences.ageRange.min) return false;
        if (user.age > currentUser.preferences.ageRange.max) return false;
        return true;
      });

      // If cursor provided, skip to that point (simple implementation)
      // In production, use proper cursor-based pagination
      let startIndex = 0;
      if (cursor) {
        const cursorIndex = filtered.findIndex(u => u.id === cursor);
        if (cursorIndex >= 0) {
          startIndex = cursorIndex + 1;
        }
      }

      filteredUsers = filtered.slice(startIndex, startIndex + limitNum);
    }

    const nextCursor = filteredUsers.length > 0 && filteredUsers.length === limitNum
      ? filteredUsers[filteredUsers.length - 1]?.id 
      : null;

    // Format users with prompts and vitals for Hinge-style display
    const currentUserLocation = UserService.pointToCoordinates(currentUser.location);
    const profiles = await Promise.all(
      filteredUsers.map(user => UserService.formatUserWithPrompts(user, currentUserLocation))
    );

    res.json({
      profiles,
      nextCursor,
      hasMore: nextCursor !== null,
      testMode: TEST_MODE, // Include flag in response for debugging
    });
  } catch (error) {
    console.error('Discover error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;

