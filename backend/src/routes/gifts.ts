import express from 'express';
import { authenticateToken } from '../middleware/auth';
import { GiftService } from '../services/giftService';
import { WalletService } from '../services/walletService';
import { MatchService } from '../services/matchService';
import { ConversationService } from '../services/conversationService';
import { UserService } from '../services/userService';

const router = express.Router();

// Get gift catalog
router.get('/catalog', authenticateToken, async (req: any, res) => {
  try {
    const gifts = await GiftService.getCatalog();
    
    console.log('Gifts catalog - Found gifts:', gifts.length);
    
    const formattedGifts = gifts.map(gift => ({
      id: gift.id,
      name: gift.name,
      description: gift.description,
      imageUrl: gift.image_url,
      price: Number(gift.price),
      category: gift.category,
      isActive: gift.is_active,
      createdAt: gift.created_at,
    }));
    
    console.log('Gifts catalog - Formatted gifts:', formattedGifts.length);

    res.json({
      gifts: formattedGifts
    });
  } catch (error) {
    console.error('Get gift catalog error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Send a gift
router.post('/send', authenticateToken, async (req: any, res) => {
  try {
    const { recipientId, giftId, message, cardId, cardType } = req.body;

    // Get gift details
    const gift = await GiftService.getById(giftId);
    if (!gift) {
      return res.status(404).json({ message: 'Gift not found' });
    }

    // Check user's wallet balance
    let wallet = await WalletService.findByUserId(req.user.id);
    if (!wallet) {
      wallet = await WalletService.create(req.user.id, 100);
    }

    if (Number(wallet.balance) < Number(gift.price)) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    // Deduct points from wallet
    await WalletService.debit(
      wallet.id,
      Number(gift.price),
      `Sent gift: ${gift.name}`
    );

    // Create sent gift record
    const sentGift = await GiftService.sendGift(req.user.id, recipientId, giftId, message, cardId, cardType);

    // Check if match already exists
    const existingMatch = await MatchService.getMatchByUsers(req.user.id, recipientId);
    
    // Check if this creates a match (mutual gift exchange) - only if no match exists yet
    const isMutual = !existingMatch && await GiftService.checkMutualGift(req.user.id, recipientId);

    if (isMutual) {
      // Create new match from mutual gifts
      const match = await MatchService.create(req.user.id, recipientId, 'gift');

      // Check if conversation already exists
      let conversation = await ConversationService.getByParticipants(req.user.id, recipientId);
      
      if (!conversation) {
        // Create conversation
        conversation = await ConversationService.create([req.user.id, recipientId]);
        
        // Update match with conversation
        await MatchService.update(match.id, { conversationId: conversation.id } as any);
      }

      return res.json({
        message: 'Gift sent and it\'s a match!',
        match: {
          id: match.id,
          matchedAt: match.matched_at,
          matchedVia: match.matched_via,
          conversationId: conversation.id
        },
        sentGift: {
          id: sentGift.id,
          gift: {
            id: gift.id,
            name: gift.name,
            description: gift.description,
            imageUrl: gift.image_url,
            price: Number(gift.price),
          },
          message: sentGift.message,
          sentAt: sentGift.sent_at
        }
      });
    }

    res.json({
      message: 'Gift sent successfully',
      sentGift: {
        id: sentGift.id,
        gift: {
          id: gift.id,
          name: gift.name,
          description: gift.description,
          imageUrl: gift.image_url,
          price: Number(gift.price),
        },
        message: sentGift.message,
        sentAt: sentGift.sent_at
      }
    });
  } catch (error: any) {
    console.error('Send gift error:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      details: error.details,
      hint: error.hint,
      stack: error.stack?.split('\n').slice(0, 5)
    });
    if (error.message === 'Insufficient balance') {
      return res.status(400).json({ message: error.message });
    }
    if (error.code === '23505') { // Unique constraint violation
      return res.status(400).json({ message: 'Gift already sent to this user' });
    }
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
});

// Get received gifts
router.get('/received', authenticateToken, async (req: any, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const { sentGifts, total } = await GiftService.getReceivedGifts(
      req.user.id,
      parseInt(limit as string),
      skip
    );

    // Populate sender and gift data
    const giftsWithDetails = await Promise.all(
      sentGifts.map(async (sentGift) => {
        const sender = await UserService.findById(sentGift.sender_id);
        const gift = await GiftService.getById(sentGift.gift_id);

        return {
          id: sentGift.id,
          sender: sender ? UserService.formatUser(sender) : null,
          gift: gift ? {
            id: gift.id,
            name: gift.name,
            description: gift.description,
            imageUrl: gift.image_url,
            price: Number(gift.price),
          } : null,
          message: sentGift.message,
          status: sentGift.status,
          cardId: (sentGift as any).card_id,
          cardType: (sentGift as any).card_type,
          sentAt: sentGift.sent_at,
          respondedAt: sentGift.responded_at,
          createdAt: sentGift.created_at,
        };
      })
    );

    res.json({
      sentGifts: giftsWithDetails,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        pages: Math.ceil(total / parseInt(limit as string))
      }
    });
  } catch (error) {
    console.error('Get received gifts error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Accept or reject a gift
router.put('/:giftId/respond', authenticateToken, async (req: any, res) => {
  try {
    const { giftId } = req.params;
    const { status } = req.body; // 'accepted' or 'rejected'

    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const sentGift = await GiftService.respondToGift(giftId, req.user.id, status);

    res.json({
      message: `Gift ${status}`,
      sentGift: {
        id: sentGift.id,
        status: sentGift.status,
        respondedAt: sentGift.responded_at,
      }
    });
  } catch (error: any) {
    console.error('Respond to gift error:', error);
    if (error.message === 'Gift not found or already responded') {
      return res.status(404).json({ message: error.message });
    }
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Accept a gift (creates match)
router.post('/:giftId/accept', authenticateToken, async (req: any, res) => {
  try {
    const { giftId } = req.params;

    const sentGift = await GiftService.respondToGift(giftId, req.user.id, 'accepted');

    // Create match if not exists
    let match = await MatchService.getMatchByUsers(sentGift.sender_id, req.user.id);
    let conversation;

    if (!match) {
      match = await MatchService.create(sentGift.sender_id, req.user.id, 'gift');
    }

    // Create conversation if not exists
    conversation = await ConversationService.getByParticipants(sentGift.sender_id, req.user.id);
    if (!conversation) {
      conversation = await ConversationService.create([sentGift.sender_id, req.user.id]);
      if (match && !match.conversation_id) {
        await MatchService.update(match.id, { conversationId: conversation.id } as any);
      }
    } else if (match && !match.conversation_id) {
      await MatchService.update(match.id, { conversationId: conversation.id } as any);
    }

    res.json({
      message: 'Gift accepted! It\'s a match!',
      match: {
        id: match?.id,
        matchedAt: match?.matched_at,
        matchedVia: match?.matched_via,
        conversationId: conversation?.id,
      },
      sentGift: {
        id: sentGift.id,
        status: sentGift.status,
      },
    });
  } catch (error: any) {
    console.error('Accept gift error:', error);
    if (error.message === 'Gift not found or already responded') {
      return res.status(404).json({ message: error.message });
    }
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Decline a gift
router.post('/:giftId/decline', authenticateToken, async (req: any, res) => {
  try {
    const { giftId } = req.params;

    const sentGift = await GiftService.respondToGift(giftId, req.user.id, 'declined');

    res.json({
      message: 'Gift declined',
      sentGift: {
        id: sentGift.id,
        status: sentGift.status,
      },
    });
  } catch (error: any) {
    console.error('Decline gift error:', error);
    if (error.message === 'Gift not found or already responded') {
      return res.status(404).json({ message: error.message });
    }
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get sent gifts (gifts sent by current user)
router.get('/sent', authenticateToken, async (req: any, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const { sentGifts, total } = await GiftService.getSentGifts(
      req.user.id,
      parseInt(limit as string),
      skip
    );

    // Populate recipient and gift data
    const giftsWithDetails = await Promise.all(
      sentGifts.map(async (sentGift) => {
        const recipient = await UserService.findById(sentGift.recipient_id);
        const gift = await GiftService.getById(sentGift.gift_id);

        return {
          id: sentGift.id,
          recipient: recipient ? UserService.formatUser(recipient) : null,
          gift: gift ? {
            id: gift.id,
            name: gift.name,
            description: gift.description,
            imageUrl: gift.image_url,
            price: Number(gift.price),
          } : null,
          message: sentGift.message,
          status: sentGift.status,
          cardId: (sentGift as any).card_id,
          cardType: (sentGift as any).card_type,
          sentAt: sentGift.sent_at,
          respondedAt: sentGift.responded_at,
          createdAt: sentGift.created_at,
        };
      })
    );

    res.json({
      sentGifts: giftsWithDetails,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        pages: Math.ceil(total / parseInt(limit as string))
      }
    });
  } catch (error) {
    console.error('Get sent gifts error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get inbound gifts (gifts received by current user)
router.get('/inbound', authenticateToken, async (req: any, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const { sentGifts, total } = await GiftService.getReceivedGifts(
      req.user.id,
      parseInt(limit as string),
      skip
    );

    // Filter only pending gifts for inbound
    const pendingGifts = sentGifts.filter(g => g.status === 'pending');

    // Populate sender and gift data
    const giftsWithDetails = await Promise.all(
      pendingGifts.map(async (sentGift) => {
        const sender = await UserService.findById(sentGift.sender_id);
        const gift = await GiftService.getById(sentGift.gift_id);

        return {
          id: sentGift.id,
          sender: sender ? UserService.formatUser(sender) : null,
          gift: gift ? {
            id: gift.id,
            name: gift.name,
            description: gift.description,
            imageUrl: gift.image_url,
            price: Number(gift.price),
          } : null,
          message: sentGift.message,
          cardId: (sentGift as any).card_id,
          cardType: (sentGift as any).card_type,
          status: sentGift.status,
          sentAt: sentGift.sent_at,
          createdAt: sentGift.created_at,
        };
      })
    );

    res.json({
      gifts: giftsWithDetails,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total: pendingGifts.length,
        pages: Math.ceil(pendingGifts.length / parseInt(limit as string))
      }
    });
  } catch (error) {
    console.error('Get inbound gifts error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router; 