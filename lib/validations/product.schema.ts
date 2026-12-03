import { z } from 'zod';

export const productVariantSchema = z.object({
  _id: z.string().optional(),
  name: z.string().trim().min(1, 'Variant name is required'),
  sku: z.string().trim().min(2, 'SKU is required').toUpperCase(),
  weightGrams: z.number().min(1),
  mrp: z.number().min(0),
  price: z.number().min(0),
  stock: z.number().int().min(0),
  lowStockThreshold: z.number().int().min(0).default(10),
  bv: z.number().min(0).default(0),
  pv: z.number().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const productImageSchema = z.object({
  url: z.string().min(1),
  publicId: z.string().optional(),
  alt: z.string().optional(),
  order: z.number().int().min(0).default(0),
});

export const productSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(2).max(180).optional(),
  shortDescription: z.string().trim().min(5).max(400),
  description: z.string().trim().min(10),
  benefits: z.string().optional(),
  usage: z.string().optional(),
  ingredients: z.string().optional(),
  category: z.string().min(1, 'Category is required'),
  tags: z.array(z.string().trim()).default([]),
  images: z.array(productImageSchema).default([]),
  variants: z.array(productVariantSchema).min(1, 'At least one variant is required'),
  status: z.enum(['draft', 'published']).default('published'),
  isFeatured: z.boolean().default(false),
  isBestSeller: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  mlmEligible: z.boolean().default(true),
  gstRate: z.number().min(0).max(28).default(5),
  seo: z
    .object({
      title: z.string().max(160).optional(),
      description: z.string().max(320).optional(),
      keywords: z.array(z.string()).optional(),
    })
    .optional(),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(100).optional(),
  description: z.string().max(500).optional(),
  image: z.string().optional(),
  parentId: z.string().nullable().optional(),
  order: z.number().int().default(0),
  isActive: z.boolean().default(true),
});
