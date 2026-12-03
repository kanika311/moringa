import { apiHandler, apiSuccess } from '@/lib/api';
import { logAdminAction } from '@/lib/audit';
import { PERMISSIONS } from '@/lib/rbac';
import { sanitizeString, slugify } from '@/lib/utils';
import { categorySchema } from '@/lib/validations/product.schema';
import { Category } from '@/models/Category';

export const GET = apiHandler(
  { auth: 'admin', permission: PERMISSIONS.CATEGORIES_MANAGE },
  async () => {
    const categories = await Category.find().sort({ order: 1, name: 1 }).lean();
    return apiSuccess({ categories });
  }
);

export const POST = apiHandler(
  {
    auth: 'admin',
    permission: PERMISSIONS.CATEGORIES_MANAGE,
    schema: categorySchema,
  },
  async ({ admin, body }) => {
    const slug = slugify(body.slug || body.name);
    const category = await Category.create({
      ...body,
      name: sanitizeString(body.name),
      slug,
    });

    await logAdminAction({
      admin: admin!,
      action: 'category.create',
      entityType: 'Category',
      entityId: category._id.toString(),
      details: { name: category.name },
    });

    return apiSuccess({ category }, 'Category created', 201);
  }
);
