import { z } from 'zod';

export const createRoleSchema = z.object({
  name: z.string().trim().min(2).max(60),
  description: z.string().max(250).optional(),
  permissions: z.array(z.string()).min(1),
});

export const createStaffSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(8).max(128),
  roleId: z.string().min(1),
  isActive: z.boolean().default(true),
});

export const siteSettingsSchema = z.object({
  siteName: z.string().trim().min(2).max(100),
  tagline: z.string().max(200).optional(),
  logoUrl: z.string().optional(),
  faviconUrl: z.string().optional(),
  announcementBar: z.string().max(250).optional(),
  announcementEnabled: z.boolean().default(true),
  contactEmail: z.string().email(),
  contactPhone: z.string().max(30),
  address: z.string().max(300),
  currency: z.string().default('INR'),
  freeShippingThreshold: z.number().min(0).default(999),
  flatShippingFee: z.number().min(0).default(79),
  defaultGstRate: z.number().min(0).max(28).default(5),
  codEnabled: z.boolean().default(true),
  razorpayEnabled: z.boolean().default(true),
  upiQrEnabled: z.boolean().default(true),
  upiQrUrl: z.string().optional(),
  upiId: z.string().optional(),
  upiMerchantName: z.string().optional(),
  socials: z
    .object({
      instagram: z.string().optional(),
      facebook: z.string().optional(),
      youtube: z.string().optional(),
      twitter: z.string().optional(),
    })
    .optional(),
  homepageSections: z
    .array(
      z.object({
        key: z.string(),
        title: z.string(),
        enabled: z.boolean(),
        order: z.number().int(),
      })
    )
    .optional(),
});
