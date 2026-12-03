import mongoose, { Schema, type Document, type Model } from 'mongoose';
import type { CommissionStatus, CommissionType } from '@/types';

export interface ICommission extends Document {
  orderId: mongoose.Types.ObjectId;
  orderNumber: string;
  buyerId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  level: number;
  type: CommissionType;
  baseBv: number;
  percentage: number;
  amount: number;
  status: CommissionStatus;
  note?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CommissionSchema = new Schema<ICommission>(
  {
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    orderNumber: { type: String, required: true },
    buyerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    level: { type: Number, required: true },
    type: {
      type: String,
      enum: ['direct', 'level', 'rank_bonus', 'reversal'],
      required: true,
    },
    baseBv: { type: Number, required: true },
    percentage: { type: Number, required: true },
    amount: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'credited', 'reversed', 'blocked'],
      default: 'credited',
      index: true,
    },
    note: { type: String },
  },
  { timestamps: true }
);

// Idempotency: only one commission record per (orderId, userId, level, type)
CommissionSchema.index({ orderId: 1, userId: 1, level: 1, type: 1 }, { unique: true });

export const Commission: Model<ICommission> =
  mongoose.models.Commission || mongoose.model<ICommission>('Commission', CommissionSchema);
