import { apiHandler, apiSuccess, AppError } from '@/lib/api';
import { Product } from '@/models/Product';
import { Review } from '@/models/Review';
import '@/models/Category';

export const GET = apiHandler({ auth: 'none' }, async ({ params }) => {
  const product = await Product.findOne({
    slug: params.slug,
    status: 'published',
  })
    .populate('category', 'name slug')
    .lean();

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const [reviews, related] = await Promise.all([
    Review.find({ productId: product._id, status: 'approved' })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean(),
    Product.find({
      _id: { $ne: product._id },
      category: (product.category as { _id?: unknown })?._id || product.category,
      status: 'published',
    })
      .populate('category', 'name slug')
      .limit(4)
      .lean(),
  ]);

  return apiSuccess({ product, reviews, related });
});
