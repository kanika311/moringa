import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IKyc extends Document {
  userId: mongoose.Types.ObjectId;
  panNumber: string;
  aadhaarLast4: string;
  bankAccountNumber: string;
  ifscCode: string;
  accountHolderName: string;
  panImageUrl: string;
  aadhaarImageUrl: string;
  bankProofUrl: string;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  reviewedBy?: mongoose.Types.ObjectId;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const KycSchema = new Schema<IKyc>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    panNumber: { type: String, required: true, uppercase: true, trim: true },
    aadhaarLast4: { type: String, required: true },
    bankAccountNumber: { type: String, required: true },
    ifscCode: { type: String, required: true, uppercase: true, trim: true },
    accountHolderName: { type: String, required: true },
    panImageUrl: { type: String, required: true },
    aadhaarImageUrl: { type: String, required: true },
    bankProofUrl: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    rejectionReason: { type: String },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'Admin' },
    reviewedAt: { type: Date },
  },
  { timestamps: true }
);

export const Kyc: Model<IKyc> =
  mongoose.models.Kyc || mongoose.model<IKyc>('Kyc', KycSchema);
