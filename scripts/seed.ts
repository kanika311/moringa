import './load-env';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../lib/db';
import { DEFAULT_ROLES } from '../lib/rbac';
import { Admin } from '../models/Admin';
import { Banner } from '../models/Banner';
import { Blog } from '../models/Blog';
import { Category } from '../models/Category';
import { Coupon } from '../models/Coupon';
import { FAQ } from '../models/FAQ';
import { Page } from '../models/Page';
import { Product } from '../models/Product';
import { Role } from '../models/Role';
import { Setting } from '../models/Setting';
import { Testimonial } from '../models/Testimonial';
import { MlmPlan } from '../models/mlm/MlmPlan';
import { Rank } from '../models/mlm/Rank';

async function seed() {
  await connectDB();
  console.log('Connected to MongoDB. Seeding Moringa Pure...');

  // 1. Roles & Super Admin
  const roleMap = new Map<string, mongoose.Types.ObjectId>();
  for (const [name, cfg] of Object.entries(DEFAULT_ROLES)) {
    const role = await Role.findOneAndUpdate(
      { name },
      { $set: { name, description: cfg.description, permissions: cfg.permissions, isSystem: true } },
      { upsert: true, new: true }
    );
    roleMap.set(name, role._id as mongoose.Types.ObjectId);
  }

  const adminPass = await bcrypt.hash('Admin@123456', 12);
  await Admin.findOneAndUpdate(
    { email: 'admin@moringapure.com' },
    {
      $setOnInsert: {
        name: 'Super Admin',
        email: 'admin@moringapure.com',
        passwordHash: adminPass,
        roleId: roleMap.get('Super Admin'),
        isActive: true,
      },
    },
    { upsert: true, new: true }
  );

  // 2. Site Settings
  await Setting.findOneAndUpdate(
    { key: 'global' },
    {
      $setOnInsert: {
        key: 'global',
        siteName: 'Moringa Pure',
        tagline: 'Organic Farm-to-Home Moringa Superfoods & Wellness Network',
        announcementBar:
          'Free shipping on orders above ₹999 • Use code MORINGA10 for 10% off!',
        announcementEnabled: true,
        contactEmail: 'support@moringapure.com',
        contactPhone: '9919340053',
        address: 'Firoshapur, Ghazipur - 233305, Uttar Pradesh, India',
        freeShippingThreshold: 999,
        flatShippingFee: 79,
        defaultGstRate: 5,
        homepageSections: [
          { key: 'hero', title: 'Hero Slider', enabled: true, order: 1 },
          { key: 'categories', title: 'Categories Grid', enabled: true, order: 2 },
          { key: 'featured', title: 'Featured Moringa Products', enabled: true, order: 3 },
          { key: 'benefits', title: 'Moringa Benefits', enabled: true, order: 4 },
          { key: 'testimonials', title: 'Customer Testimonials', enabled: true, order: 5 },
          { key: 'blog', title: 'Blog Preview', enabled: true, order: 6 },
          { key: 'newsletter', title: 'Newsletter Signup', enabled: true, order: 7 },
        ],
      },
    },
    { upsert: true }
  );

  // 3. Categories
  const categoryDefs = [
    { name: 'Moringa Powder', slug: 'moringa-powder', description: 'Shade-dried micro-fine leaf powders', order: 1 },
    { name: 'Moringa Capsules', slug: 'moringa-capsules', description: 'Vegan HPMC daily nutrition capsules', order: 2 },
    { name: 'Moringa Tea', slug: 'moringa-tea', description: 'Antioxidant herbal infusions & tea bags', order: 3 },
    { name: 'Moringa Oil', slug: 'moringa-oil', description: 'Cold-pressed Ben oil for skin & hair', order: 4 },
    { name: 'Moringa Leaves', slug: 'moringa-leaves', description: 'Whole sun-protected dried leaves', order: 5 },
    { name: 'Moringa Seeds', slug: 'moringa-seeds', description: 'Raw PKM-1 seeds & roasted kernels', order: 6 },
  ];

  const catIds = new Map<string, mongoose.Types.ObjectId>();
  for (const c of categoryDefs) {
    const doc = await Category.findOneAndUpdate(
      { slug: c.slug },
      { $set: { ...c, isActive: true } },
      { upsert: true, new: true }
    );
    catIds.set(c.slug, doc._id as mongoose.Types.ObjectId);
  }

  // 4. 16 Moringa Products
  const productSeeds = [
    {
      name: 'ANOP Kalmegh Powder (Andrographis Paniculata)',
      slug: 'anop-kalmegh-powder-100g',
      category: 'moringa-powder',
      shortDescription: '100% pure Kalmegh leaf powder traditionally used for daily wellness & immunity.',
      skuBase: 'BW-KAL-000101',
      price: 89,
      mrp: 100,
      bv: 60,
      pv: 6,
      weightGrams: 100,
      imageUrl: '/images/products/kalmegh-powder.jpg',
      isFeatured: true,
    },
    {
      name: 'ANOP Dried Lemon Grass Leaves (100g)',
      slug: 'anop-dried-lemon-grass-leaves-100g',
      category: 'moringa-leaves',
      shortDescription: '100% pure dried Cymbopogon Citratus leaves for aromatic herbal teas & infusions.',
      skuBase: 'BW-LEM-000101',
      price: 135,
      mrp: 150,
      bv: 90,
      pv: 9,
      weightGrams: 100,
      imageUrl: '/images/products/lemon-grass-leaves.jpg',
      isFeatured: true,
    },
    {
      name: 'ANOP Pure Amla Juice (1 Litre)',
      slug: 'anop-pure-amla-juice-1l',
      category: 'moringa-oil',
      shortDescription: 'Traditional pure Indian gooseberry juice rich in natural Vitamin C & daily wellness.',
      skuBase: 'BW-AML-000101',
      price: 269,
      mrp: 299,
      bv: 160,
      pv: 16,
      weightGrams: 1000,
      imageUrl: '/images/products/amla-juice.jpg',
      isFeatured: true,
    },
    {
      name: 'ANOP Moriviva Pure Moringa Powder (1 Kg)',
      slug: 'anop-moriviva-moringa-powder-1kg',
      category: 'moringa-powder',
      shortDescription: 'Ayurveda Aahara pure Moringa superfood herb pack from Anuj Organic & Natural Product.',
      skuBase: 'BW-MOR-000101',
      price: 1499,
      mrp: 2000,
      bv: 900,
      pv: 90,
      weightGrams: 1000,
      imageUrl: '/images/products/moriviva-moringa-powder.jpg',
      isFeatured: true,
      isBestSeller: true,
    },
    {
      name: 'Organic Shade-Dried Moringa Leaf Powder',
      slug: 'organic-shade-dried-moringa-leaf-powder',
      category: 'moringa-powder',
      shortDescription: 'Micro-fine 100% pure Moringa Oleifera leaf powder rich in plant protein & iron.',
      skuBase: 'MRG-PWD-ORG',
      price: 349,
      mrp: 449,
      bv: 200,
      pv: 20,
      weightGrams: 250,
      imageUrl: '/images/products/moriviva-moringa-powder.jpg',
      isFeatured: true,
      isBestSeller: true,
    },
    {
      name: 'Superfood Moringa Powder Family Value Pack',
      slug: 'superfood-moringa-powder-family-pack',
      category: 'moringa-powder',
      shortDescription: '1kg resealable pouch for daily family smoothies, soups, and green lattes.',
      skuBase: 'MRG-PWD-FAM',
      price: 899,
      mrp: 1199,
      bv: 550,
      pv: 55,
      weightGrams: 1000,
      isFeatured: true,
    },
    {
      name: 'Sprouted Moringa + Spirulina Detox Blend',
      slug: 'sprouted-moringa-spirulina-detox-blend',
      category: 'moringa-powder',
      shortDescription: 'Dual chlorophyll powerhouse combining organic moringa leaf and blue-green spirulina.',
      skuBase: 'MRG-PWD-SPR',
      price: 499,
      mrp: 629,
      bv: 300,
      pv: 30,
      weightGrams: 200,
      isNewArrival: true,
    },
    {
      name: 'Moringa + Ashwagandha Vitality Powder',
      slug: 'moringa-ashwagandha-vitality-powder',
      category: 'moringa-powder',
      shortDescription: 'Adaptogenic daily blend for stress resilience, stamina, and balanced energy.',
      skuBase: 'MRG-PWD-ASH',
      price: 549,
      mrp: 699,
      bv: 320,
      pv: 32,
      weightGrams: 250,
      isFeatured: true,
    },
    {
      name: 'Pure Moringa Leaf 500mg Vegan Capsules (60 Caps)',
      slug: 'pure-moringa-leaf-500mg-capsules-60',
      category: 'moringa-capsules',
      shortDescription: 'Zero-binder plant cellulose capsules packed with freshly milled organic moringa leaf.',
      skuBase: 'MRG-CAP-060',
      price: 429,
      mrp: 549,
      bv: 250,
      pv: 25,
      weightGrams: 90,
      isFeatured: true,
      isBestSeller: true,
    },
    {
      name: 'Moringa Joint & Bone Support Capsules (120 Caps)',
      slug: 'moringa-joint-bone-capsules-120',
      category: 'moringa-capsules',
      shortDescription: 'Moringa extract enriched with natural turmeric curcumin and plant calcium.',
      skuBase: 'MRG-CAP-120',
      price: 749,
      mrp: 949,
      bv: 450,
      pv: 45,
      weightGrams: 160,
      isFeatured: true,
    },
    {
      name: 'Moringa & Amla Immunity Capsules (90 Caps)',
      slug: 'moringa-amla-immunity-capsules',
      category: 'moringa-capsules',
      shortDescription: 'Vitamin C + Moringa antioxidant synergy for year-round immune defense.',
      skuBase: 'MRG-CAP-AML',
      price: 529,
      mrp: 649,
      bv: 300,
      pv: 30,
      weightGrams: 120,
      isNewArrival: true,
    },
    {
      name: 'Moringa Mint Refreshing Herbal Tea (25 Bags)',
      slug: 'moringa-mint-herbal-tea-25',
      category: 'moringa-tea',
      shortDescription: 'Caffeine-free crisp peppermint and moringa leaf pyramid tea bags.',
      skuBase: 'MRG-TEA-MNT',
      price: 279,
      mrp: 349,
      bv: 150,
      pv: 15,
      weightGrams: 60,
      isFeatured: true,
    },
    {
      name: 'Moringa Tulsi Ginger Wellness Tea (50 Bags)',
      slug: 'moringa-tulsi-ginger-tea-50',
      category: 'moringa-tea',
      shortDescription: 'Warming Ayurvedic infusion with Krishna Tulsi, dry ginger, and moringa.',
      skuBase: 'MRG-TEA-TLS',
      price: 469,
      mrp: 599,
      bv: 280,
      pv: 28,
      weightGrams: 120,
      isBestSeller: true,
    },
    {
      name: 'Loose-Leaf Moringa Lemon Verbena Infusion',
      slug: 'loose-leaf-moringa-lemon-verbena',
      category: 'moringa-tea',
      shortDescription: 'Whole dried moringa leaves blended with citrusy lemongrass and verbena.',
      skuBase: 'MRG-TEA-LMN',
      price: 349,
      mrp: 429,
      bv: 200,
      pv: 20,
      weightGrams: 100,
    },
    {
      name: 'Cold-Pressed Virgin Moringa Seed Oil (100ml)',
      slug: 'cold-pressed-virgin-moringa-oil-100ml',
      category: 'moringa-oil',
      shortDescription: 'Unrefined Behenic-rich Ben oil for radiant skin hydration and scalp nourishment.',
      skuBase: 'MRG-OIL-100',
      price: 699,
      mrp: 899,
      bv: 420,
      pv: 42,
      weightGrams: 150,
      isFeatured: true,
      isBestSeller: true,
    },
    {
      name: 'Moringa & Rosemary Hair Growth Elixir (200ml)',
      slug: 'moringa-rosemary-hair-elixir-200ml',
      category: 'moringa-oil',
      shortDescription: 'Cold-pressed moringa oil infused with organic rosemary and bhringraj.',
      skuBase: 'MRG-OIL-200',
      price: 849,
      mrp: 1099,
      bv: 500,
      pv: 50,
      weightGrams: 250,
      isNewArrival: true,
    },
    {
      name: 'Whole Dried Organic Moringa Leaves (200g)',
      slug: 'whole-dried-organic-moringa-leaves-200g',
      category: 'moringa-leaves',
      shortDescription: 'Carefully hand-plucked intact leaves for broths, curries, and homemade teas.',
      skuBase: 'MRG-LEV-200',
      price: 299,
      mrp: 379,
      bv: 170,
      pv: 17,
      weightGrams: 200,
      isFeatured: true,
    },
    {
      name: 'Bulk Culinary Dried Moringa Leaves (500g)',
      slug: 'bulk-culinary-dried-moringa-leaves-500g',
      category: 'moringa-leaves',
      shortDescription: 'Restaurant and household pack of clean, stem-free dried drumstick leaves.',
      skuBase: 'MRG-LEV-500',
      price: 629,
      mrp: 799,
      bv: 360,
      pv: 36,
      weightGrams: 500,
    },
    {
      name: 'Raw PKM-1 Winged Moringa Seeds (250g)',
      slug: 'raw-pkm1-winged-moringa-seeds-250g',
      category: 'moringa-seeds',
      shortDescription: 'High-germination heirloom seeds for home gardening, sprouting, or daily chewing.',
      skuBase: 'MRG-SED-RAW',
      price: 399,
      mrp: 499,
      bv: 220,
      pv: 22,
      weightGrams: 250,
      isFeatured: true,
    },
    {
      name: 'De-Husked Moringa Seed Kernels (150g)',
      slug: 'dehusked-moringa-seed-kernels-150g',
      category: 'moringa-seeds',
      shortDescription: 'Ready-to-eat nutritious moringa kernels supporting healthy blood sugar and sleep.',
      skuBase: 'MRG-SED-KRN',
      price: 449,
      mrp: 569,
      bv: 260,
      pv: 26,
      weightGrams: 150,
    },
  ];

  for (const p of productSeeds) {
    const categoryId = catIds.get(p.category);
    await Product.findOneAndUpdate(
      { slug: p.slug },
      {
        $set: {
          name: p.name,
          slug: p.slug,
          shortDescription: p.shortDescription,
          description: `<p>${p.shortDescription}</p><p>Harvested from certified organic farms in Tamil Nadu and shade-dried under controlled temperatures to retain peak phytonutrients.</p>`,
          benefits: '<ul><li>Rich in plant-based iron, calcium, and vitamin C</li><li>Supports natural metabolism and clean energy</li><li>Contains 46+ natural antioxidants</li></ul>',
          usage: '<p>Use consistently as part of your daily nutrition routine.</p>',
          ingredients: '100% Certified Organic Moringa Oleifera',
          category: categoryId,
          tags: ['moringa', 'organic', p.category.replace('moringa-', '')],
          images: [
            {
              url:
                ('imageUrl' in p && p.imageUrl) ||
                (p.category === 'moringa-powder'
                  ? '/images/products/moriviva-moringa-powder.jpg'
                  : p.category === 'moringa-leaves' || p.category === 'moringa-tea'
                    ? '/images/products/lemon-grass-leaves.jpg'
                    : p.category === 'moringa-capsules'
                      ? '/images/products/amla-juice.jpg'
                      : '/images/products/kalmegh-powder.jpg'),
              alt: p.name,
              order: 0,
            },
          ],
          variants: [
            {
              name: `${p.weightGrams}g Standard`,
              sku: p.skuBase,
              weightGrams: p.weightGrams,
              mrp: p.mrp,
              price: p.price,
              stock: 100,
              lowStockThreshold: 10,
              bv: p.bv,
              pv: p.pv,
              isActive: true,
            },
            {
              name: `Twin Value Pack (2x)`,
              sku: `${p.skuBase}-2X`,
              weightGrams: p.weightGrams * 2,
              mrp: p.mrp * 2,
              price: Math.round(p.price * 1.85),
              stock: 60,
              lowStockThreshold: 10,
              bv: Math.round(p.bv * 1.9),
              pv: Math.round(p.pv * 1.9),
              isActive: true,
            },
          ],
          status: 'published',
          isFeatured: Boolean(p.isFeatured),
          isBestSeller: Boolean(p.isBestSeller),
          isNewArrival: Boolean(p.isNewArrival),
          mlmEligible: true,
          gstRate: 5,
        },
      },
      { upsert: true, new: true }
    );
  }

  // 5. Coupons
  await Coupon.findOneAndUpdate(
    { code: 'MORINGA10' },
    {
      $setOnInsert: {
        code: 'MORINGA10',
        description: '10% off orders above ₹499',
        discountType: 'percent',
        discountValue: 10,
        minOrderAmount: 499,
        maxDiscountAmount: 300,
        perUserLimit: 5,
        expiresAt: new Date(Date.now() + 365 * 86400_000),
        isActive: true,
      },
    },
    { upsert: true }
  );

  // 6. CMS Banners, Pages, Blogs, FAQs, Testimonials
  if ((await Banner.countDocuments()) === 0) {
    await Banner.create([
      {
        title: 'Pure Shade-Dried Organic Moringa',
        subtitle:
          '92 nutrients, 46 antioxidants & clean plant energy — farm-fresh from South India.',
        ctaText: 'Shop Moringa',
        ctaLink: '/shop',
        imageUrl: '/images/hero-moringa.svg',
        position: 'hero',
        order: 1,
        isActive: true,
      },
      {
        title: 'Build Your Wellness Partner Network',
        subtitle:
          'Share organic moringa superfoods and earn transparent 5-level commissions & rank bonuses.',
        ctaText: 'Join Partner Program',
        ctaLink: '/register',
        imageUrl: '/images/hero-moringa.svg',
        position: 'hero',
        order: 2,
        isActive: true,
      },
    ]);
  }

  const staticPages = [
    {
      title: 'About Moringa Pure',
      slug: 'about',
      content:
        '<p>Moringa Pure partners directly with certified organic farmers in Coimbatore and Salem to bring fresh, shade-dried Moringa Oleifera superfoods to households across India.</p><p>Through our community Wellness Partner model, loyal customers can refer friends and earn direct and level commissions transparently.</p>',
    },
    {
      title: 'Terms & Conditions',
      slug: 'terms',
      content:
        '<p>All orders are subject to product availability and server-side price verification. MLM partner commissions are calculated strictly on verified paid orders and reversed upon cancellation or return.</p>',
    },
    {
      title: 'Privacy Policy',
      slug: 'privacy-policy',
      content:
        '<p>We protect your personal data, KYC documents, and payment transactions using encrypted httpOnly sessions and industry-standard security controls.</p>',
    },
  ];
  for (const pg of staticPages) {
    await Page.findOneAndUpdate(
      { slug: pg.slug },
      { $setOnInsert: { ...pg, isPublished: true } },
      { upsert: true }
    );
  }

  if ((await Blog.countDocuments()) === 0) {
    await Blog.create([
      {
        title: '5 Morning Smoothies with Organic Moringa Powder',
        slug: '5-morning-smoothies-with-moringa-powder',
        excerpt: 'Boost your morning energy naturally with a single teaspoon of shade-dried moringa.',
        content:
          '<p>Blend 1 tsp Moringa Pure Leaf Powder with banana, spinach, almond milk, and chia seeds for an energizing antioxidant breakfast.</p>',
        coverImage: '/images/placeholder-product.svg',
        category: 'Recipes',
        isPublished: true,
      },
      {
        title: 'Cold-Pressed Moringa Oil for Skin Barrier Repair',
        slug: 'cold-pressed-moringa-oil-skin-repair',
        excerpt: 'Why ancient Egyptians treasured Ben oil for hydration and radiant skin.',
        content:
          '<p>Rich in oleic acid and vitamin E, virgin cold-pressed moringa oil absorbs cleanly without clogging pores.</p>',
        coverImage: '/images/placeholder-product.svg',
        category: 'Skincare',
        isPublished: true,
      },
      {
        title: 'Understanding Shade-Dried vs Sun-Dried Moringa',
        slug: 'shade-dried-vs-sun-dried-moringa',
        excerpt: 'How drying temperature determines chlorophyll, vitamin C, and nutrient retention.',
        content:
          '<p>UV rays degrade delicate vitamins. Shade-drying preserves the vibrant emerald green color and full phytonutrient profile.</p>',
        coverImage: '/images/placeholder-product.svg',
        category: 'Science',
        isPublished: true,
      },
    ]);
  }

  if ((await FAQ.countDocuments()) === 0) {
    await FAQ.create([
      {
        question: 'Is Moringa Pure 100% organic and lab tested?',
        answer: 'Yes, every harvest batch is FSSAI compliant and tested for purity and heavy metals.',
        category: 'Quality',
        order: 1,
      },
      {
        question: 'How does the Wellness Partner MLM program work?',
        answer:
          'Every customer gets a unique referral code. When friends register with your code and purchase BV-eligible moringa products, you earn direct and level commissions up to 5 levels deep.',
        category: 'Partner Program',
        order: 2,
      },
      {
        question: 'Can I use my MLM wallet balance to buy products?',
        answer: 'Yes! You can apply your wallet balance at checkout or withdraw via UPI/Bank after KYC.',
        category: 'Wallet',
        order: 3,
      },
    ]);
  }

  if ((await Testimonial.countDocuments()) === 0) {
    await Testimonial.create([
      {
        name: 'Ananya Krishnan',
        roleOrCity: 'Bengaluru • Gold Partner',
        rating: 5,
        quote: 'The shade-dried moringa powder is vibrant green and tastes super fresh. My family loves it!',
        order: 1,
      },
      {
        name: 'Rajeshwari Nair',
        roleOrCity: 'Kochi • Verified Buyer',
        rating: 5,
        quote: 'Cold-pressed moringa oil transformed my dry winter skin within two weeks.',
        order: 2,
      },
      {
        name: 'Vikram Deshmukh',
        roleOrCity: 'Pune • Silver Partner',
        rating: 5,
        quote: 'Transparent wallet ledger and fast UPI payouts make sharing Moringa Pure effortless.',
        order: 3,
      },
    ]);
  }

  // 7. MLM Plan & Ranks
  await MlmPlan.findOneAndUpdate(
    { key: 'default' },
    {
      $setOnInsert: {
        key: 'default',
        name: 'Moringa Unilevel 5-Level Plan',
        planType: 'unilevel',
        maxDepth: 5,
        directCommissionPercent: 10,
        levels: [
          { level: 1, percentage: 10 },
          { level: 2, percentage: 5 },
          { level: 3, percentage: 3 },
          { level: 4, percentage: 2 },
          { level: 5, percentage: 1 },
        ],
        triggerOn: 'payment',
        monthlyMinPersonalBv: 100,
        minWithdrawalAmount: 500,
        tdsPercent: 5,
        requireKycForWithdrawal: true,
        isActive: true,
      },
    },
    { upsert: true }
  );

  const rankDefs = [
    { name: 'Starter', order: 1, minPersonalVolume: 0, minTeamVolume: 0, minActiveDirects: 0, bonusPercentage: 0, flatBonus: 0, badgeColor: '#81C784' },
    { name: 'Silver', order: 2, minPersonalVolume: 200, minTeamVolume: 1000, minActiveDirects: 2, bonusPercentage: 1, flatBonus: 500, badgeColor: '#9E9E9E' },
    { name: 'Gold', order: 3, minPersonalVolume: 500, minTeamVolume: 5000, minActiveDirects: 4, bonusPercentage: 2, flatBonus: 1500, badgeColor: '#F59E0B' },
    { name: 'Diamond', order: 4, minPersonalVolume: 1000, minTeamVolume: 20000, minActiveDirects: 6, bonusPercentage: 4, flatBonus: 5000, badgeColor: '#2E7D32' },
  ];
  for (const r of rankDefs) {
    await Rank.findOneAndUpdate({ name: r.name }, { $setOnInsert: r }, { upsert: true });
  }

  console.log('Seed completed successfully!');
  console.log('Super Admin login: admin@moringapure.com / Admin@123456');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
