import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface ILevelRule {
  level: number;
  percentage: number;
  minRankRequired?: string;
}

export interface IMlmPlan extends Document {
  key: string;
  name: string;
  planType: 'unilevel';
  maxDepth: number;
  directCommissionPercent: number;
  levels: ILevelRule[];
  triggerOn: 'payment' | 'delivery';
  monthlyMinPersonalBv: number;
  minWithdrawalAmount: number;
  tdsPercent: number;
  requireKycForWithdrawal: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const MlmPlanSchema = new Schema<IMlmPlan>(
  {
    key: { type: String, default: 'default', unique: true },
    name: { type: String, required: true, default: 'Moringa Unilevel 5-Level Plan' },
    planType: { type: String, enum: ['unilevel'], default: 'unilevel' },
    maxDepth: { type: Number, default: 5, min: 1, max: 15 },
    directCommissionPercent: { type: Number, default: 10, min: 0, max: 50 },
    levels: [
      {
        level: { type: Number, required: true },
        percentage: { type: Number, required: true, min: 0 },
        minRankRequired: { type: String },
      },
    ],
    triggerOn: { type: String, enum: ['payment', 'delivery'], default: 'payment' },
    monthlyMinPersonalBv: { type: Number, default: 100 },
    minWithdrawalAmount: { type: Number, default: 500 },
    tdsPercent: { type: Number, default: 5 },
    requireKycForWithdrawal: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const MlmPlan: Model<IMlmPlan> =
  mongoose.models.MlmPlan || mongoose.model<IMlmPlan>('MlmPlan', MlmPlanSchema);
