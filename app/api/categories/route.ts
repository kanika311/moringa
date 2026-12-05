import { apiHandler, apiSuccess } from '@/lib/api';
import { Category } from '@/models/Category';

export const GET = apiHandler({ auth: 'none' }, async () => {
  const categories = await Category.find({ isActive: true })
    .sort({ order: 1, name: 1 })
    .lean();
  const response = apiSuccess({ categories });
  response.headers.set('Cache-Control', 'public, max-age=0, s-maxage=120, stale-while-revalidate=600');
  return response;
});
