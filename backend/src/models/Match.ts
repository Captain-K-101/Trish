import mongoose, { Document, Schema } from 'mongoose';

export interface IMatch extends Document {
  users: mongoose.Types.ObjectId[];
  matchedAt: Date;
  isActive: boolean;
  lastInteraction: Date;
  conversationId?: mongoose.Types.ObjectId;
  matchedVia: 'like' | 'gift' | 'superlike';
  createdAt: Date;
  updatedAt: Date;
}

const matchSchema = new Schema<IMatch>({
  users: [{
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  }],
  matchedAt: {
    type: Date,
    default: Date.now,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  lastInteraction: {
    type: Date,
    default: Date.now,
  },
  conversationId: {
    type: Schema.Types.ObjectId,
    ref: 'Conversation',
  },
  matchedVia: {
    type: String,
    enum: ['like', 'gift', 'superlike'],
    required: true,
  },
}, {
  timestamps: true,
});

// Compound index to ensure unique matches between users
matchSchema.index({ users: 1 }, { unique: true });

// Index for finding matches by user
matchSchema.index({ users: 1, isActive: 1 });

export const Match = mongoose.model<IMatch>('Match', matchSchema); 