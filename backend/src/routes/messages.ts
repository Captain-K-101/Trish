import express from 'express';
import { authenticateToken } from '../middleware/auth';
import { MessageService } from '../services/messageService';
import { ConversationService } from '../services/conversationService';
import { UserService } from '../services/userService';

const router = express.Router();

// Get conversations
router.get('/conversations', authenticateToken, async (req: any, res) => {
  try {
    const conversations = await ConversationService.getConversations(req.user.id);

    // Populate participants and last message
    const conversationsWithDetails = await Promise.all(
      conversations.map(async (conversation) => {
        const participantIds = conversation.participants.filter(id => id !== req.user.id);
        const otherUser = participantIds.length > 0 
          ? await UserService.findById(participantIds[0])
          : null;
        
        const currentUser = await UserService.findById(req.user.id);

        return {
          id: conversation.id,
          participants: [
            currentUser ? UserService.formatUser(currentUser) : null,
            otherUser ? UserService.formatUser(otherUser) : null
          ].filter(Boolean),
          lastMessageId: conversation.last_message_id,
          lastMessageAt: conversation.last_message_at,
          isActive: conversation.is_active,
          unreadCount: conversation.unread_count,
          createdAt: conversation.created_at,
        };
      })
    );

    res.json({ conversations: conversationsWithDetails });
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get messages for a conversation
router.get('/conversations/:conversationId', authenticateToken, async (req: any, res) => {
  try {
    const { conversationId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    // Verify user is part of conversation
    const conversation = await ConversationService.getById(conversationId, req.user.id);
    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    const { messages, total } = await MessageService.getMessages(
      conversationId,
      parseInt(limit as string),
      skip
    );

    // Get participant IDs and find the other user
    const participantIds = conversation.participants.filter(id => id !== req.user.id);
    const otherUser = participantIds.length > 0 
      ? await UserService.findById(participantIds[0])
      : null;

    // Populate sender data
    const messagesWithSenders = await Promise.all(
      messages.map(async (message) => {
        const sender = await UserService.findById(message.sender_id);
        return {
          id: message.id,
          conversationId: message.conversation_id,
          sender: sender ? UserService.formatUser(sender) : null,
          content: message.content,
          messageType: message.message_type,
          giftId: message.gift_id,
          isRead: message.is_read,
          readAt: message.read_at,
          createdAt: message.created_at,
        };
      })
    );

    res.json({
      conversation: {
        id: conversation.id,
        participants: [
          req.user.id,
          ...participantIds
        ],
      },
      messages: messagesWithSenders.reverse(), // Return in chronological order
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        pages: Math.ceil(total / parseInt(limit as string))
      }
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Send a message
router.post('/conversations/:conversationId', authenticateToken, async (req: any, res) => {
  try {
    const { conversationId } = req.params;
    const { content, messageType, giftId } = req.body;

    // Verify user is part of conversation
    const conversation = await ConversationService.getById(conversationId, req.user.id);
    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    const message = await MessageService.create({
      conversationId,
      senderId: req.user.id,
      content,
      messageType: messageType || 'text',
      giftId,
    });

    const sender = await UserService.findById(req.user.id);

    res.status(201).json({
      message: {
        id: message.id,
        conversationId: message.conversation_id,
        sender: sender ? UserService.formatUser(sender) : null,
        content: message.content,
        messageType: message.message_type,
        giftId: message.gift_id,
        isRead: message.is_read,
        createdAt: message.created_at,
      }
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Mark messages as read
router.put('/conversations/:conversationId/read', authenticateToken, async (req: any, res) => {
  try {
    const { conversationId } = req.params;
    const { messageIds } = req.body;

    // Verify user is part of conversation
    const conversation = await ConversationService.getById(conversationId, req.user.id);
    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    // Mark messages as read
    await MessageService.markAsRead(conversationId, messageIds, req.user.id);

    res.json({ message: 'Messages marked as read' });
  } catch (error) {
    console.error('Mark read error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router; 