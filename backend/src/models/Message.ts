import mongoose, { Document, Schema } from 'mongoose';

export interface IMessage extends Document {
  conversationId: mongoose.Types.ObjectId;
  senderId: mongoose.Types.ObjectId;
  content: string;
  messageType: 'text' | 'gift' | 'image';
  giftId?: mongoose.Types.ObjectId;
  isRead: boolean;
  readAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const messageSchema = new Schema<IMessage>({
  conversationId: {
    type: Schema.Types.ObjectId,
    ref: 'Conversation',
    required: true,
  },
  senderId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  content: {
    type: String,
    required: true,
    maxlength: 1000,
  },
  messageType: {
    type: String,
    enum: ['text', 'gift', 'image'],
    default: 'text',
  },
  giftId: {
    type: Schema.Types.ObjectId,
    ref: 'Gift',
  },
  isRead: {
    type: Boolean,
    default: false,
  },
  readAt: {
    type: Date,
  },
}, {
  timestamps: true,
});

// Index for finding messages by conversation
messageSchema.index({ conversationId: 1, createdAt: -1 });

// Index for finding unread messages
messageSchema.index({ conversationId: 1, isRead: 1 });

export const Message = mongoose.model<IMessage>('Message', messageSchema); 