import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
  avatar?: string;
  emailVerified: boolean;
  emailVerifyToken?: string | null;
  resetPasswordToken?: string | null;
  resetPasswordExpires?: Date | null;
  status: 'active' | 'blocked';
  tokenVersion: number;
  referralCode: string;
  sponsorId?: mongoose.Types.ObjectId | null;
  path: string;
  level: number;
  rank: string;
  walletBalance: number;
  mlmBlocked: boolean;
  personalVolume: number;
  teamVolume: number;
  monthlyPersonalBv: number;
  lastActiveMonth?: string;
  isActiveThisMonth: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    passwordHash: { type: String, required: true, select: false },
    avatar: { type: String },
    emailVerified: { type: Boolean, default: false },
    emailVerifyToken: { type: String, default: null, select: false },
    resetPasswordToken: { type: String, default: null, select: false },
    resetPasswordExpires: { type: Date, default: null, select: false },
    status: { type: String, enum: ['active', 'blocked'], default: 'active' },
    tokenVersion: { type: Number, default: 0 },
    referralCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    sponsorId: { type: Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    path: { type: String, default: '', index: true },
    level: { type: Number, default: 0, index: true },
    rank: { type: String, default: 'Starter' },
    walletBalance: { type: Number, default: 0, min: 0 },
    mlmBlocked: { type: Boolean, default: false },
    personalVolume: { type: Number, default: 0 },
    teamVolume: { type: Number, default: 0 },
    monthlyPersonalBv: { type: Number, default: 0 },
    lastActiveMonth: { type: String },
    isActiveThisMonth: { type: Boolean, default: false },
  },
  { timestamps: true }
);

UserSchema.index({ path: 1, level: 1 });
UserSchema.index({ sponsorId: 1, isActiveThisMonth: 1 });

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
