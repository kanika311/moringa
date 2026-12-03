import { z } from 'zod';

export const bannerSchema = z.object({
  title: z.string().trim().min(2).max(140),
  subtitle: z.string().max(300).optional(),
  ctaText: z.string().max(50).optional(),
  ctaLink: z.string().max(200).optional(),
  imageUrl: z.string().min(1),
  mobileImageUrl: z.string().optional(),
  position: z.enum(['hero', 'promo', 'category']).default('hero'),
  order: z.number().int().default(0),
  isActive: z.boolean().default(true),
});

export const pageSchema = z.object({
  title: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(2).max(160).optional(),
  content: z.string().min(10),
  seoTitle: z.string().max(160).optional(),
  seoDescription: z.string().max(320).optional(),
  isPublished: z.boolean().default(true),
});

export const blogSchema = z.object({
  title: z.string().trim().min(3).max(180),
  slug: z.string().trim().min(2).max(180).optional(),
  excerpt: z.string().trim().min(10).max(400),
  content: z.string().min(20),
  coverImage: z.string().min(1),
  category: z.string().trim().default('Wellness'),
  tags: z.array(z.string()).default([]),
  authorName: z.string().trim().default('Moringa Pure Editorial'),
  isPublished: z.boolean().default(true),
});

export const faqSchema = z.object({
  question: z.string().trim().min(5).max(300),
  answer: z.string().trim().min(5).max(2000),
  category: z.string().trim().default('General'),
  order: z.number().int().default(0),
  isActive: z.boolean().default(true),
});

export const testimonialSchema = z.object({
  name: z.string().trim().min(2).max(80),
  roleOrCity: z.string().trim().max(80).default('Verified Buyer'),
  rating: z.number().int().min(1).max(5).default(5),
  quote: z.string().trim().min(10).max(600),
  avatar: z.string().optional(),
  isActive: z.boolean().default(true),
  order: z.number().int().default(0),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  phone: z.string().trim().optional(),
  subject: z.string().trim().min(3).max(150),
  message: z.string().trim().min(10).max(2000),
});
