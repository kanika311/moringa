export interface HomeProductItem {
  id: string;
  dbProductId?: string;
  dbVariantId?: string;
  name: string;
  slug: string;
  category: string;
  categorySlug: string;
  weight: string;
  price: number;
  mrp: number;
  badge?: string;
  bv: number;
  image: string;
  shortDescription: string;
}

export interface HeroProductConfig {
  key: 'powder' | 'capsules' | 'tea' | 'oil';
  label: string;
  title: string;
  slug: string;
  tagline: string;
  weight: string;
  price: number;
  mrp: number;
  bv: number;
  image: string;
  bgGradient: string;
  accentHex: string;
  softHex: string;
  benefits: [string, string, string];
  orbitChips: [string, string, string];
}

export const HERO_PRODUCTS: HeroProductConfig[] = [
  {
    key: 'powder',
    label: 'Moringa Powder',
    title: 'Organic Shade-Dried Moringa Leaf Powder',
    slug: 'organic-shade-dried-moringa-leaf-powder',
    tagline: 'Micro-fine, emerald green leaf powder gently shade-dried to preserve natural vitality.',
    weight: '250g',
    price: 349,
    mrp: 449,
    bv: 200,
    image: '/images/products/moriviva-moringa-powder.jpg',
    bgGradient: 'from-[#FBF7EC] via-[#EDF5E3] to-[#DDE8D0]',
    accentHex: '#2F5D3A',
    softHex: '#8DBF5A',
    benefits: [
      'Rich in natural plant iron, calcium & vitamin C',
      'Shade-dried below 40°C for vibrant chlorophyll',
      'Blends effortlessly in smoothies, warm water & bowls',
    ],
    orbitChips: ['92 nutrients', 'Shade-dried below 40°C', 'Zero additives'],
  },
  {
    key: 'capsules',
    label: 'Moringa Capsules',
    title: 'Pure Moringa Leaf 500mg Vegan Capsules',
    slug: 'pure-moringa-leaf-500mg-capsules-60',
    tagline: 'Clean plant-cellulose HPMC capsules filled purely with freshly milled moringa leaf.',
    weight: '60 caps',
    price: 429,
    mrp: 549,
    bv: 250,
    image: '/images/products/amla-juice.jpg',
    bgGradient: 'from-[#F7F9F1] via-[#E3EED6] to-[#D1E2BE]',
    accentHex: '#254C30',
    softHex: '#7CB342',
    benefits: [
      'Zero binders, fillers, or synthetic coatings',
      'Convenient daily botanical routine for busy schedules',
      'Traditionally used to support everyday stamina',
    ],
    orbitChips: ['100% Vegan HPMC', '500mg pure leaf', 'Zero binders'],
  },
  {
    key: 'tea',
    label: 'Moringa Tea',
    title: 'Moringa Mint Refreshing Herbal Tea',
    slug: 'moringa-mint-herbal-tea-25',
    tagline: 'Crisp peppermint meets hand-cut moringa leaves in a soothing caffeine-free infusion.',
    weight: '25 bags',
    price: 279,
    mrp: 349,
    bv: 150,
    image: '/images/products/lemon-grass-leaves.jpg',
    bgGradient: 'from-[#FBF7EC] via-[#E5F2EB] to-[#CDE4D7]',
    accentHex: '#245242',
    softHex: '#68B684',
    benefits: [
      'Naturally caffeine-free for calm morning or evening sipping',
      'Aromatic garden mint paired with whole leaf cuts',
      'Rich in gentle polyphenols and plant antioxidants',
    ],
    orbitChips: ['Caffeine-free', '46 antioxidants', 'Whole-leaf cut'],
  },
  {
    key: 'oil',
    label: 'Moringa Oil',
    title: 'Cold-Pressed Virgin Moringa Seed Oil',
    slug: 'cold-pressed-virgin-moringa-oil-100ml',
    tagline: 'First-press golden Ben oil rich in oleic acid for deep skin barrier & scalp nourishment.',
    weight: '100ml',
    price: 699,
    mrp: 899,
    bv: 420,
    image: '/images/products/kalmegh-powder.jpg',
    bgGradient: 'from-[#FBF7EC] via-[#F5EDD4] to-[#E9DFC0]',
    accentHex: '#4F5D2F',
    softHex: '#A7B85A',
    benefits: [
      'Unrefined cold-pressed extraction from heirloom PKM-1 seeds',
      'Lightweight silky absorption for face, hair & cuticles',
      'Traditionally valued in Ayurveda for lasting hydration',
    ],
    orbitChips: ['Cold-pressed', 'Rich in oleic acid', 'Hexane-free'],
  },
];

export const HOME_PRODUCTS: HomeProductItem[] = [
  {
    id: 'prod-powder-250',
    name: 'Organic Shade-Dried Moringa Leaf Powder',
    slug: 'organic-shade-dried-moringa-leaf-powder',
    category: 'Moringa Powder',
    categorySlug: 'moringa-powder',
    weight: '250g',
    price: 349,
    mrp: 449,
    badge: 'Best Seller',
    bv: 200,
    image: '/images/products/moriviva-moringa-powder.jpg',
    shortDescription: 'Micro-fine organic leaf powder rich in plant nutrients and chlorophyll.',
  },
  {
    id: 'prod-caps-60',
    name: 'Pure Moringa Leaf 500mg Vegan Capsules (60 caps)',
    slug: 'pure-moringa-leaf-500mg-capsules-60',
    category: 'Moringa Capsules',
    categorySlug: 'moringa-capsules',
    weight: '60 caps',
    price: 429,
    mrp: 549,
    badge: 'Best Seller',
    bv: 250,
    image: '/images/products/amla-juice.jpg',
    shortDescription: 'Vegan HPMC capsules packed with pure shade-dried moringa leaf.',
  },
  {
    id: 'prod-tea-25',
    name: 'Moringa Mint Refreshing Herbal Tea (25 bags)',
    slug: 'moringa-mint-herbal-tea-25',
    category: 'Moringa Tea',
    categorySlug: 'moringa-tea',
    weight: '25 bags',
    price: 279,
    mrp: 349,
    bv: 150,
    image: '/images/products/lemon-grass-leaves.jpg',
    shortDescription: 'Crisp caffeine-free herbal infusion blending moringa and garden mint.',
  },
  {
    id: 'prod-oil-100',
    name: 'Cold-Pressed Virgin Moringa Seed Oil',
    slug: 'cold-pressed-virgin-moringa-oil-100ml',
    category: 'Moringa Oil',
    categorySlug: 'moringa-oil',
    weight: '100ml',
    price: 699,
    mrp: 899,
    badge: 'Best Seller',
    bv: 420,
    image: '/images/products/kalmegh-powder.jpg',
    shortDescription: 'Unrefined golden Ben oil for radiant skin and scalp nourishment.',
  },
  {
    id: 'prod-ashwa-250',
    name: 'Moringa + Ashwagandha Vitality Powder',
    slug: 'moringa-ashwagandha-vitality-powder',
    category: 'Moringa Powder',
    categorySlug: 'moringa-powder',
    weight: '250g',
    price: 549,
    mrp: 699,
    bv: 320,
    image: '/images/products/kalmegh-powder.jpg',
    shortDescription: 'Traditional botanical blend combining organic moringa leaf and ashwagandha root.',
  },
  {
    id: 'prod-family-1kg',
    name: 'Superfood Moringa Powder Family Value Pack',
    slug: 'superfood-moringa-powder-family-pack',
    category: 'Moringa Powder',
    categorySlug: 'moringa-powder',
    weight: '1kg',
    price: 899,
    mrp: 1199,
    bv: 550,
    image: '/images/products/moriviva-moringa-powder.jpg',
    shortDescription: '1kg resealable pouch for daily family smoothies, soups, and lattes.',
  },
  {
    id: 'prod-leaves-200',
    name: 'Whole Dried Organic Moringa Leaves',
    slug: 'whole-dried-organic-moringa-leaves-200g',
    category: 'Moringa Leaves',
    categorySlug: 'moringa-leaves',
    weight: '200g',
    price: 299,
    mrp: 379,
    bv: 170,
    image: '/images/products/lemon-grass-leaves.jpg',
    shortDescription: 'Hand-plucked intact dried leaves for home broths, curries, and steepings.',
  },
  {
    id: 'prod-seeds-250',
    name: 'Raw PKM-1 Winged Moringa Seeds',
    slug: 'raw-pkm1-winged-moringa-seeds-250g',
    category: 'Moringa Seeds',
    categorySlug: 'moringa-seeds',
    weight: '250g',
    price: 399,
    mrp: 499,
    bv: 220,
    image: '/images/products/amla-juice.jpg',
    shortDescription: 'Heirloom PKM-1 winged seeds ideal for sprouting, chewing, or planting.',
  },
];

export const HOME_CATEGORIES = [
  { name: 'Powder', slug: 'moringa-powder', tagline: 'Micro-fine leaf', image: '/images/products/moriviva-moringa-powder.jpg' },
  { name: 'Capsules', slug: 'moringa-capsules', tagline: '500mg vegan HPMC', image: '/images/products/amla-juice.jpg' },
  { name: 'Tea', slug: 'moringa-tea', tagline: 'Herbal infusions', image: '/images/products/lemon-grass-leaves.jpg' },
  { name: 'Oil', slug: 'moringa-oil', tagline: 'Cold-pressed Ben oil', image: '/images/products/kalmegh-powder.jpg' },
  { name: 'Leaves', slug: 'moringa-leaves', tagline: 'Whole shade-dried', image: '/images/products/lemon-grass-leaves.jpg' },
  { name: 'Seeds', slug: 'moringa-seeds', tagline: 'Heirloom PKM-1', image: '/images/products/moriviva-moringa-powder.jpg' },
];
