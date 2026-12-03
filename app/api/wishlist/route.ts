import { z } from 'zod';
import { apiHandler, apiSuccess } from '@/lib/api';
import { Wishlist } from '@/models/Wishlist';
import '@/models/Product';
import '@/models/Category';

export const GET = apiHandler({ auth: 'user' }, async ({ user }) => {
  const wishlist = await Wishlist.findOne({ userId: user!.id })
    .populate({
      path: 'products',
      match: { status: 'published' },
      populate: { path: 'category', select: 'name slug' },
    })
    .lean();

  return apiSuccess({ products: wishlist?.products ?? [] });
});

const toggleWishlistSchema = z.object({
  productId: z.string().min(1),
});

export const POST = apiHandler(
  { auth: 'user', schema: toggleWishlistSchema },
  async ({ user, body }) => {
    let wishlist = await Wishlist.findOne({ userId: user!.id });
    if (!wishlist) {
      wishlist = await Wishlist.create({ userId: user!.id, products: [] });
    }

    const exists = wishlist.products.some((p) => p.toString() === body.productId);
    if (exists) {
      wishlist.products = wishlist.products.filter(
        (p) => p.toString() !== body.productId
      );
    } else {
      wishlist.products.push(body.productId as unknown as typeof wishlist.products[0]);
    }
    await wishlist.save();

    return apiSuccess(
      { added: !exists, productIds: wishlist.products.map((p) => p.toString()) },
      exists ? 'Removed from wishlist' : 'Added to wishlist'
    );
  }
);
