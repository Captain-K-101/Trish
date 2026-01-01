import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { Message } from '../models/Message';
import { Conversation } from '../models/Conversation';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  user?: any;
}

export const setupSocketIO = (io: Server): void => {
  // Authentication middleware
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication error'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
      const user = await User.findById(decoded.userId).select('-password');
      
      if (!user) {
        return next(new Error('User not found'));
      }

      socket.userId = decoded.userId;
      socket.user = user;
      
      // Update user online status
      await User.findByIdAndUpdate(decoded.userId, { 
        isOnline: true, 
        lastSeen: new Date() 
      });
      
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`User ${socket.userId} connected`);

    // Join user's personal room
    socket.join(`user:${socket.userId}`);

    // Handle joining conversation rooms
    socket.on('join-conversation', (conversationId: string) => {
      socket.join(`conversation:${conversationId}`);
      console.log(`User ${socket.userId} joined conversation ${conversationId}`);
    });

    // Handle leaving conversation rooms
    socket.on('leave-conversation', (conversationId: string) => {
      socket.leave(`conversation:${conversationId}`);
      console.log(`User ${socket.userId} left conversation ${conversationId}`);
    });

    // Handle new message
    socket.on('send-message', async (data: {
      conversationId: string;
      content: string;
      messageType?: 'text' | 'gift' | 'image';
      giftId?: string;
    }) => {
      try {
        const { conversationId, content, messageType = 'text', giftId } = data;

        // Create new message
        const message = new Message({
          conversationId,
          senderId: socket.userId,
          content,
          messageType,
          giftId,
        });

        await message.save();

        // Update conversation
        await Conversation.findByIdAndUpdate(conversationId, {
          lastMessage: message._id,
          lastMessageAt: new Date(),
          $inc: { [`unreadCount.${socket.userId}`]: 0 }, // Reset sender's unread count
        });

        // Emit to conversation room
        io.to(`conversation:${conversationId}`).emit('new-message', {
          message: {
            _id: message._id,
            conversationId: message.conversationId,
            senderId: message.senderId,
            content: message.content,
            messageType: message.messageType,
            giftId: message.giftId,
            isRead: message.isRead,
            createdAt: message.createdAt,
          },
        });

        // Emit conversation update
        io.to(`conversation:${conversationId}`).emit('conversation-updated', {
          conversationId,
          lastMessage: message._id,
          lastMessageAt: message.createdAt,
        });

      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Handle message read
    socket.on('mark-read', async (data: { conversationId: string; messageIds: string[] }) => {
      try {
        const { conversationId, messageIds } = data;

        // Mark messages as read
        await Message.updateMany(
          { _id: { $in: messageIds }, senderId: { $ne: socket.userId } },
          { isRead: true, readAt: new Date() }
        );

        // Update conversation unread count
        await Conversation.findByIdAndUpdate(conversationId, {
          $set: { [`unreadCount.${socket.userId}`]: 0 },
        });

        // Emit read status
        io.to(`conversation:${conversationId}`).emit('messages-read', {
          conversationId,
          messageIds,
          readBy: socket.userId,
        });

      } catch (error) {
        console.error('Error marking messages as read:', error);
      }
    });

    // Handle typing indicator
    socket.on('typing-start', (conversationId: string) => {
      socket.to(`conversation:${conversationId}`).emit('user-typing', {
        conversationId,
        userId: socket.userId,
        isTyping: true,
      });
    });

    socket.on('typing-stop', (conversationId: string) => {
      socket.to(`conversation:${conversationId}`).emit('user-typing', {
        conversationId,
        userId: socket.userId,
        isTyping: false,
      });
    });

    // Handle disconnect
    socket.on('disconnect', async () => {
      console.log(`User ${socket.userId} disconnected`);
      
      // Update user offline status
      if (socket.userId) {
        await User.findByIdAndUpdate(socket.userId, { 
          isOnline: false, 
          lastSeen: new Date() 
        });
      }
    });
  });
}; 