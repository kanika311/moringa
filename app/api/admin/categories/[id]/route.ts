import { apiHandler, apiSuccess, AppError } from '@/lib/api';
import { logAdminAction } from '@/lib/audit';
import { PERMISSIONS } from '@/lib/rbac';
import { categorySchema } from '@/lib/validations/product.schema';
import { Category } from '@/models/Category';

export const PATCH = apiHandler(
  {
    auth: 'admin',
    permission: PERMISSIONS.CATEGORIES_MANAGE,
    schema: categorySchema.partial(),
  },
  async ({ admin, params, body }) => {
    const updated = await Category.findByIdAndUpdate(
      params.id,
      { $set: body },
      { new: true }
    );
    if (!updated) throw new AppError('Category not found', 404);

    await logAdminAction({
      admin: admin!,
      action: 'category.update',
      entityType: 'Category',
      entityId: updated._id.toString(),
    });

    return apiSuccess({ category: updated }, 'Category updated');
  }
);

export const DELETE = apiHandler(
  { auth: 'admin', permission: PERMISSIONS.CATEGORIES_MANAGE },
  async ({ admin, params }) => {
    const deleted = await Category.findByIdAndDelete(params.id);
    if (!deleted) throw new AppError('Category not found', 404);

    await logAdminAction({
      admin: admin!,
      action: 'category.delete',
      entityType: 'Category',
      entityId: params.id,
    });

    return apiSuccess(null, 'Category deleted');
  }
);
