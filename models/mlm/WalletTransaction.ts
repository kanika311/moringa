import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IWalletTransaction extends Document {
  userId: mongoose.Types.ObjectId;
  type: 'credit' | 'debit';
  category:
    | 'commission'
    | 'rank_bonus'
    | 'order_payment'
    | 'withdrawal'
    | 'withdrawal_refund'
    | 'commission_reversal'
    | 'admin_adjustment'
    | 'order_refund';
  amount: number;
  balanceAfter: number;
  status: 'completed' | 'pending' | 'reversed';
  referenceType?: string;
  referenceId?: string;
  level?: number;
  description: string;
  createdAt: Date;
}

const WalletTransactionSchema = new Schema<IWalletTransaction>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: ['credit', 'debit'], required: true },
    category: {
      type: String,
      enum: [
        'commission',
        'rank_bonus',
        'order_payment',
        'withdrawal',
        'withdrawal_refund',
        'commission_reversal',
        'admin_adjustment',
        'order_refund',
      ],
      required: true,
    },
    amount: { type: Number, required: true, min: 0 },
    balanceAfter: { type: Number, required: true },
    status: { type: String, enum: ['completed', 'pending', 'reversed'], default: 'completed' },
    referenceType: { type: String },
    referenceId: { type: String, index: true },
    level: { type: Number },
    description: { type: String, required: true },
  },
  { timestamps: true }
);

WalletTransactionSchema.index({ userId: 1, createdAt: -1 });

export const WalletTransaction: Model<IWalletTransaction> =
  mongoose.models.WalletTransaction ||
  mongoose.model<IWalletTransaction>('WalletTransaction', WalletTransactionSchema);
