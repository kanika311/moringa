import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IBanner extends Document {
  title: string;
  subtitle?: string;
  ctaText?: string;
  ctaLink?: string;
  imageUrl: string;
  mobileImageUrl?: string;
  position: 'hero' | 'promo' | 'category';
  order: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BannerSchema = new Schema<IBanner>(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String },
    ctaText: { type: String },
    ctaLink: { type: String },
    imageUrl: { type: String, required: true },
    mobileImageUrl: { type: String },
    position: { type: String, enum: ['hero', 'promo', 'category'], default: 'hero' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Banner: Model<IBanner> =
  mongoose.models.Banner || mongoose.model<IBanner>('Banner', BannerSchema);
