import { apiHandler, apiSuccess, AppError } from '@/lib/api';
import { sanitizeString } from '@/lib/utils';
import { reviewSchema } from '@/lib/validations/order.schema';
import { Order } from '@/models/Order';
import { Product } from '@/models/Product';
import { Review } from '@/models/Review';

export const GET = apiHandler({ auth: 'none' }, async ({ req }) => {
  const productId = req.nextUrl.searchParams.get('productId');
  const filter: Record<string, unknown> = { status: 'approved' };
  if (productId) filter.productId = productId;

  const reviews = await Review.find(filter).sort({ createdAt: -1 }).limit(50).lean();
  return apiSuccess({ reviews });
});

export const POST = apiHandler(
  { auth: 'user', schema: reviewSchema },
  async ({ user, body }) => {
    const product = await Product.findById(body.productId);
    if (!product) throw new AppError('Product not found', 404);

    const purchased = await Order.exists({
      userId: user!.id,
      'items.productId': product._id,
      orderStatus: { $in: ['confirmed', 'packed', 'shipped', 'delivered'] },
    });

    const review = await Review.create({
      productId: product._id,
      userId: user!.id,
      userName: user!.name,
      rating: body.rating,
      title: sanitizeString(body.title),
      comment: sanitizeString(body.comment),
      isVerifiedPurchase: Boolean(purchased),
      status: 'approved',
    });

    const stats = await Review.aggregate<{ avg: number; count: number }>([
      { $match: { productId: product._id, status: 'approved' } },
      { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);

    if (stats[0]) {
      product.ratingAvg = Math.round(stats[0].avg * 10) / 10;
      product.ratingCount = stats[0].count;
      await product.save();
    }

    return apiSuccess({ review }, 'Review submitted', 201);
  }
);
