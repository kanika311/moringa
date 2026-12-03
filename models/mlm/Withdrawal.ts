import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IWithdrawal extends Document {
  userId: mongoose.Types.ObjectId;
  amount: number;
  tdsAmount: number;
  netPayable: number;
  method: 'bank' | 'upi';
  payoutDetails: {
    upiId?: string;
    bankName?: string;
    accountNumber?: string;
    ifscCode?: string;
    accountHolderName?: string;
  };
  status: 'pending' | 'approved' | 'paid' | 'rejected';
  transactionRef?: string;
  adminNote?: string;
  processedBy?: mongoose.Types.ObjectId;
  processedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const WithdrawalSchema = new Schema<IWithdrawal>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    amount: { type: Number, required: true, min: 1 },
    tdsAmount: { type: Number, default: 0 },
    netPayable: { type: Number, required: true },
    method: { type: String, enum: ['bank', 'upi'], required: true },
    payoutDetails: {
      upiId: String,
      bankName: String,
      accountNumber: String,
      ifscCode: String,
      accountHolderName: String,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'paid', 'rejected'],
      default: 'pending',
      index: true,
    },
    transactionRef: { type: String },
    adminNote: { type: String },
    processedBy: { type: Schema.Types.ObjectId, ref: 'Admin' },
    processedAt: { type: Date },
  },
  { timestamps: true }
);

export const Withdrawal: Model<IWithdrawal> =
  mongoose.models.Withdrawal || mongoose.model<IWithdrawal>('Withdrawal', WithdrawalSchema);
