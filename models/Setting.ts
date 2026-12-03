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
  upiQrEnabled: boolean;
  upiQrUrl?: string;
  upiId?: string;
  upiMerchantName?: string;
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
    upiQrEnabled: { type: Boolean, default: true },
    upiQrUrl: { type: String, default: '/images/upi-qr.jpg' },
    upiId: { type: String, default: 'QR919838590070-0008@unionbankofindia' },
    upiMerchantName: { type: String, default: 'ANUJ ORGANIC AND NATURAL PRODUCT' },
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
