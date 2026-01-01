import mongoose, { Document, Schema } from 'mongoose';

export interface IUserInteraction extends Document {
  senderId: mongoose.Types.ObjectId;
  recipientId: mongoose.Types.ObjectId;
  interactionType: 'like' | 'pass' | 'superlike';
  createdAt: Date;
  updatedAt: Date;
}

const userInteractionSchema = new Schema<IUserInteraction>({
  senderId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  recipientId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  interactionType: {
    type: String,
    enum: ['like', 'pass', 'superlike'],
    required: true,
  },
}, {
  timestamps: true,
});

// Compound index to ensure unique interactions between users
userInteractionSchema.index({ senderId: 1, recipientId: 1 }, { unique: true });

// Index for finding interactions by recipient
userInteractionSchema.index({ recipientId: 1, interactionType: 1 });

// Index for finding likes by sender
userInteractionSchema.index({ senderId: 1, interactionType: 1 });

export const UserInteraction = mongoose.model<IUserInteraction>('UserInteraction', userInteractionSchema); 