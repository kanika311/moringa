import React from 'react';
import { BlogPreviewSection, type HomeBlogItem } from '@/components/home/BlogPreviewSection';
import { BenefitsSection } from '@/components/home/BenefitsSection';
import { CategoryGrid } from '@/components/home/CategoryGrid';
import { FaqAccordionSection, type FaqAccordionItem } from '@/components/home/FaqAccordionSection';
import { FarmToHomeStory } from '@/components/home/FarmToHomeStory';
import { FeaturedCarousel } from '@/components/home/FeaturedCarousel';
import { KumoHeroSelector } from '@/components/home/KumoHeroSelector';
import { NewsletterSection } from '@/components/home/NewsletterSection';
import { PartnerCalculatorSection } from '@/components/home/PartnerCalculatorSection';
import { ReviewsSlider, type ReviewSlideItem } from '@/components/home/ReviewsSlider';
import { TrustMarquee } from '@/components/home/TrustMarquee';
import { HOME_PRODUCTS, type HomeProductItem } from '@/data/home-products';
import { connectDB } from '@/lib/db';
import { Blog } from '@/models/Blog';
import { FAQ } from '@/models/FAQ';
import { Product } from '@/models/Product';
import { Testimonial } from '@/models/Testimonial';

export const dynamic = 'force-dynamic';

async function getHomeData() {
  try {
    await connectDB();
    const [dbProducts, testimonials, blogs, faqs] = await Promise.all([
      Product.find({ status: 'published' })
        .populate('category', 'name slug')
        .lean(),
      Testimonial.find({ isActive: true }).sort({ order: 1 }).limit(6).lean(),
      Blog.find({ isPublished: true }).sort({ publishedAt: -1 }).limit(3).lean(),
      FAQ.find({ isActive: true }).sort({ order: 1 }).limit(6).lean(),
    ]);

    const dbBySlug = new Map(dbProducts.map((p) => [p.slug, p]));

    // Hydrate our mock catalog with live MongoDB _id / variantId / image when seeded
    const hydratedProducts: HomeProductItem[] = HOME_PRODUCTS.map((item) => {
      const match = dbBySlug.get(item.slug);
      if (!match || !match.variants[0]) return item;
      const v = match.variants[0];
      return {
        ...item,
        dbProductId: match._id.toString(),
        dbVariantId: v._id.toString(),
        price: v.price ?? item.price,
        mrp: v.mrp ?? item.mrp,
        bv: v.bv ?? item.bv,
        image: match.images[0]?.url || item.image,
      };
    });

    return {
      hydratedProducts,
      reviews: JSON.parse(JSON.stringify(testimonials)) as ReviewSlideItem[],
      blogs: JSON.parse(JSON.stringify(blogs)) as HomeBlogItem[],
      faqs: JSON.parse(JSON.stringify(faqs)) as FaqAccordionItem[],
    };
  } catch {
    return {
      hydratedProducts: HOME_PRODUCTS,
      reviews: [],
      blogs: [],
      faqs: [],
    };
  }
}

export default async function HomePage() {
  const { hydratedProducts, reviews, blogs, faqs } = await getHomeData();

  return (
    <div className="overflow-x-clip bg-[#FBF7EC] text-[#1B2A1F]">
      {/* 2. Interactive Kumo-inspired Hero Product Selector */}
      <KumoHeroSelector hydratedProducts={hydratedProducts} />

      {/* 3. Trust Strip Auto-Scrolling Marquee */}
      <TrustMarquee />

      {/* 4. Shop by Category (6 cards) */}
      <CategoryGrid />

      {/* 5. Scroll-Driven "From Farm to Home" Story */}
      <FarmToHomeStory />

      {/* 6. Featured Products Carousel */}
      <FeaturedCarousel products={hydratedProducts} />

      {/* 7. 4 Interactive Expandable Benefits */}
      <BenefitsSection />

      {/* 8. Wellness Partner Calculator */}
      <PartnerCalculatorSection />

      {/* 9. Customer Reviews Slider */}
      <ReviewsSlider reviews={reviews} />

      {/* 10. Blog Preview (3 cards) */}
      <BlogPreviewSection blogs={blogs} />

      {/* 11. FAQ Accordion */}
      <FaqAccordionSection faqs={faqs} />

      {/* 12. Newsletter Signup */}
      <NewsletterSection />
    </div>
  );
}
