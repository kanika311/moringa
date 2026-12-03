import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IHomepageSection {
  key: string;
  title: string;
  enabled: boolean;
  order: number;
}

export interface ISetting extends Document {
  key: string;
  siteName: string;
  tagline?: string;
  logoUrl?: string;
  faviconUrl?: string;
  announcementBar?: string;
  announcementEnabled: boolean;
  contactEmail: string;
  contactPhone: string;
  address: string;
  currency: string;
  freeShippingThreshold: number;
  flatShippingFee: number;
  defaultGstRate: number;
  codEnabled: boolean;
  razorpayEnabled: boolean;
  socials?: {
    instagram?: string;
    facebook?: string;
    youtube?: string;
    twitter?: string;
  };
  homepageSections: IHomepageSection[];
}

const SettingSchema = new Schema<ISetting>(
  {
    key: { type: String, default: 'global', unique: true },
    siteName: { type: String, default: 'Moringa Pure' },
    tagline: { type: String, default: 'Organic Farm-to-Home Moringa Superfoods & Wellness Network' },
    logoUrl: { type: String, default: '/images/logo.jpg' },
    faviconUrl: { type: String, default: '/favicon.ico' },
    announcementBar: {
      type: String,
      default: 'Free shipping on orders above ₹999 • 100% USDA & India Organic Certified Moringa',
    },
    announcementEnabled: { type: Boolean, default: true },
    contactEmail: { type: String, default: 'support@moringapure.com' },
    contactPhone: { type: String, default: '+91 98765 43210' },
    address: { type: String, default: 'Firosapur, Alawalpur, Jakhania, Ghazipur, Uttar Pradesh - 233305' },
    currency: { type: String, default: 'INR' },
    freeShippingThreshold: { type: Number, default: 999 },
    flatShippingFee: { type: Number, default: 79 },
    defaultGstRate: { type: Number, default: 5 },
    codEnabled: { type: Boolean, default: true },
    razorpayEnabled: { type: Boolean, default: true },
    socials: {
      instagram: String,
      facebook: String,
      youtube: String,
      twitter: String,
    },
    homepageSections: [
      {
        key: String,
        title: String,
        enabled: { type: Boolean, default: true },
        order: Number,
      },
    ],
  },
  { timestamps: true }
);

export const Setting: Model<ISetting> =
  mongoose.models.Setting || mongoose.model<ISetting>('Setting', SettingSchema);
