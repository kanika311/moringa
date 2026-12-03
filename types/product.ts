export interface ProductVariantDTO {
  _id?: string;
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

export interface ProductImageDTO {
  url: string;
  publicId?: string;
  alt?: string;
  order: number;
}

export interface ProductDTO {
  _id: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  benefits?: string;
  usage?: string;
  ingredients?: string;
  category: string | { _id: string; name: string; slug: string };
  tags: string[];
  images: ProductImageDTO[];
  variants: ProductVariantDTO[];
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
  createdAt: string;
}
