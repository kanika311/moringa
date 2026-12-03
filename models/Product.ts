import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IProductVariant {
  _id: mongoose.Types.ObjectId;
  name: string;
  sku: string;
  weightGrams: number;
  mrp: number;
  price: number;
  stock: number;
  lowStockThreshold: number;
  bv: number;
  pv: number;
  isActive: boolean;
}

export interface IProductImage {
  url: string;
  publicId?: string;
  alt?: string;
  order: number;
}

export interface IProduct extends Document {
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  benefits?: string;
  usage?: string;
  ingredients?: string;
  category: mongoose.Types.ObjectId;
  tags: string[];
  images: IProductImage[];
  variants: IProductVariant[];
  status: 'draft' | 'published';
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  mlmEligible: boolean;
  gstRate: number;
  ratingAvg: number;
  ratingCount: number;
  seo?: {
    title?: string;
    description?: string;
    keywords?: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

const ProductVariantSchema = new Schema<IProductVariant>(
  {
    name: { type: String, required: true, trim: true },
    sku: { type: String, required: true, uppercase: true, trim: true },
    weightGrams: { type: Number, required: true, min: 1 },
    mrp: { type: Number, required: true, min: 0 },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    lowStockThreshold: { type: Number, default: 10 },
    bv: { type: Number, default: 0, min: 0 },
    pv: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { _id: true }
);

const ProductImageSchema = new Schema<IProductImage>(
  {
    url: { type: String, required: true },
    publicId: { type: String },
    alt: { type: String },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    shortDescription: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    benefits: { type: String },
    usage: { type: String },
    ingredients: { type: String },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    tags: [{ type: String, trim: true }],
    images: [ProductImageSchema],
    variants: {
      type: [ProductVariantSchema],
      validate: [(v: IProductVariant[]) => v.length > 0, 'Product must have at least one variant'],
    },
    status: { type: String, enum: ['draft', 'published'], default: 'published', index: true },
    isFeatured: { type: Boolean, default: false, index: true },
    isBestSeller: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    mlmEligible: { type: Boolean, default: true },
    gstRate: { type: Number, default: 5, min: 0, max: 28 },
    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },
    seo: {
      title: String,
      description: String,
      keywords: [String],
    },
  },
  { timestamps: true }
);

ProductSchema.index({ name: 'text', shortDescription: 'text', tags: 'text' });
ProductSchema.index({ 'variants.sku': 1 });

export const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);
