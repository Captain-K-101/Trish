import mongoose, { Document, Schema } from 'mongoose';

export interface IGift extends Document {
  name: string;
  description: string;
  imageUrl: string;
  price: number;
  category: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ISentGift extends Document {
  senderId: mongoose.Types.ObjectId;
  recipientId: mongoose.Types.ObjectId;
  giftId: mongoose.Types.ObjectId;
  message?: string;
  status: 'pending' | 'accepted' | 'rejected';
  sentAt: Date;
  respondedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const giftSchema = new Schema<IGift>({
  name: {
    type: String,
    required: true,
    maxlength: 100,
  },
  description: {
    type: String,
    required: true,
    maxlength: 500,
  },
  imageUrl: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  category: {
    type: String,
    required: true,
    maxlength: 50,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

const sentGiftSchema = new Schema<ISentGift>({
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
  giftId: {
    type: Schema.Types.ObjectId,
    ref: 'Gift',
    required: true,
  },
  message: {
    type: String,
    maxlength: 200,
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected'],
    default: 'pending',
  },
  sentAt: {
    type: Date,
    default: Date.now,
  },
  respondedAt: {
    type: Date,
  },
}, {
  timestamps: true,
});

// Indexes for Gift
giftSchema.index({ isActive: 1, category: 1 });
giftSchema.index({ price: 1 });

// Indexes for SentGift
sentGiftSchema.index({ senderId: 1, recipientId: 1 });
sentGiftSchema.index({ recipientId: 1, status: 1 });
sentGiftSchema.index({ status: 1, sentAt: -1 });

export const Gift = mongoose.model<IGift>('Gift', giftSchema);
export const SentGift = mongoose.model<ISentGift>('SentGift', sentGiftSchema); 