import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IRank extends Document {
  name: string;
  order: number;
  minPersonalVolume: number;
  minTeamVolume: number;
  minActiveDirects: number;
  bonusPercentage: number;
  flatBonus: number;
  badgeColor: string;
}

const RankSchema = new Schema<IRank>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    order: { type: Number, required: true, unique: true },
    minPersonalVolume: { type: Number, default: 0 },
    minTeamVolume: { type: Number, default: 0 },
    minActiveDirects: { type: Number, default: 0 },
    bonusPercentage: { type: Number, default: 0 },
    flatBonus: { type: Number, default: 0 },
    badgeColor: { type: String, default: '#2E7D32' },
  },
  { timestamps: true }
);

export const Rank: Model<IRank> =
  mongoose.models.Rank || mongoose.model<IRank>('Rank', RankSchema);
