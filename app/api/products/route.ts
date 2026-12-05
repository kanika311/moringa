import { apiHandler, apiSuccess } from '@/lib/api';
import { escapeRegex, parsePagination } from '@/lib/utils';
import { Category } from '@/models/Category';
import { Product } from '@/models/Product';

export const GET = apiHandler(
  { auth: 'none', rateLimit: { limit: 120, windowMs: 60_000 } },
  async ({ req }) => {
  const sp = req.nextUrl.searchParams;
  const { page, limit, skip } = parsePagination(sp);

  const query: Record<string, unknown> = { status: 'published' };

  const categoryParam = sp.get('category');
  if (categoryParam) {
    const cat = await Category.findOne({ slug: categoryParam }).lean();
    if (cat) {
      query.category = cat._id;
    } else if (/^[0-9a-fA-F]{24}$/.test(categoryParam)) {
      query.category = categoryParam;
    }
  }

  const rawSearch = sp.get('q')?.trim();
  if (rawSearch) {
    const search = escapeRegex(rawSearch.slice(0, 100));
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { shortDescription: { $regex: search, $options: 'i' } },
      { tags: { $regex: search, $options: 'i' } },
    ];
  }

  const minPrice = Number(sp.get('minPrice'));
  const maxPrice = Number(sp.get('maxPrice'));
  if (!Number.isNaN(minPrice) && minPrice > 0) {
    query['variants.price'] = { ...(query['variants.price'] as object), $gte: minPrice };
  }
  if (!Number.isNaN(maxPrice) && maxPrice > 0) {
    query['variants.price'] = { ...(query['variants.price'] as object), $lte: maxPrice };
  }

  const minRating = Number(sp.get('rating'));
  if (!Number.isNaN(minRating) && minRating > 0) {
    query.ratingAvg = { $gte: minRating };
  }

  if (sp.get('inStock') === 'true') {
    query['variants.stock'] = { $gt: 0 };
  }
  if (sp.get('featured') === 'true') query.isFeatured = true;
  if (sp.get('bestSeller') === 'true') query.isBestSeller = true;
  if (sp.get('newArrival') === 'true') query.isNewArrival = true;

  const sortParam = sp.get('sort') || 'newest';
  let sort: Record<string, 1 | -1> = { createdAt: -1 };
  if (sortParam === 'price_asc') sort = { 'variants.0.price': 1 };
  else if (sortParam === 'price_desc') sort = { 'variants.0.price': -1 };
  else if (sortParam === 'rating') sort = { ratingAvg: -1, ratingCount: -1 };
  else if (sortParam === 'popular') sort = { isBestSeller: -1, ratingCount: -1 };

  const [items, total] = await Promise.all([
    Product.find(query)
      .populate('category', 'name slug')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Product.countDocuments(query),
  ]);

  const response = apiSuccess({
    items,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  });
  response.headers.set('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=300');
  return response;
});
