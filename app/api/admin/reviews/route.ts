import { z } from 'zod';
import { apiHandler, apiSuccess, AppError } from '@/lib/api';
import { logAdminAction } from '@/lib/audit';
import { PERMISSIONS } from '@/lib/rbac';
import { Product } from '@/models/Product';
import { Review } from '@/models/Review';

export const GET = apiHandler(
  { auth: 'admin', permission: PERMISSIONS.REVIEWS_MODERATE },
  async ({ req }) => {
    const status = req.nextUrl.searchParams.get('status');
    const query = status ? { status } : {};
    const reviews = await Review.find(query)
      .populate('productId', 'name slug')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    return apiSuccess({ reviews });
  }
);

const moderateReviewSchema = z.object({
  id: z.string().min(1),
  status: z.enum(['approved', 'rejected', 'pending']),
});

export const PATCH = apiHandler(
  {
    auth: 'admin',
    permission: PERMISSIONS.REVIEWS_MODERATE,
    schema: moderateReviewSchema,
  },
  async ({ admin, body }) => {
    const review = await Review.findByIdAndUpdate(
      body.id,
      { $set: { status: body.status } },
      { new: true }
    );
    if (!review) throw new AppError('Review not found', 404);

    const stats = await Review.aggregate<{ avg: number; count: number }>([
      { $match: { productId: review.productId, status: 'approved' } },
      { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);
    await Product.findByIdAndUpdate(review.productId, {
      $set: {
        ratingAvg: stats[0] ? Math.round(stats[0].avg * 10) / 10 : 0,
        ratingCount: stats[0]?.count ?? 0,
      },
    });

    await logAdminAction({
      admin: admin!,
      action: `review.${body.status}`,
      entityType: 'Review',
      entityId: review._id.toString(),
    });

    return apiSuccess({ review }, 'Review moderated');
  }
);
