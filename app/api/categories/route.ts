import { apiHandler, apiSuccess } from '@/lib/api';
import { Category } from '@/models/Category';

export const GET = apiHandler({ auth: 'none' }, async () => {
  const categories = await Category.find({ isActive: true })
    .sort({ order: 1, name: 1 })
    .lean();
  return apiSuccess({ categories });
});
