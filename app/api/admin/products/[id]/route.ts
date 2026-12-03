import { apiHandler, apiSuccess, AppError } from '@/lib/api';
import { logAdminAction } from '@/lib/audit';
import { PERMISSIONS } from '@/lib/rbac';
import { sanitizeRichHtml, sanitizeString, slugify } from '@/lib/utils';
import { productSchema } from '@/lib/validations/product.schema';
import { Product } from '@/models/Product';

export const GET = apiHandler(
  { auth: 'admin', permission: PERMISSIONS.PRODUCTS_READ },
  async ({ params }) => {
    const product = await Product.findById(params.id).populate('category', 'name slug').lean();
    if (!product) throw new AppError('Product not found', 404);
    return apiSuccess({ product });
  }
);

export const PATCH = apiHandler(
  {
    auth: 'admin',
    permission: PERMISSIONS.PRODUCTS_WRITE,
    schema: productSchema.partial(),
  },
  async ({ admin, params, body }) => {
    const updateData: Record<string, unknown> = { ...body };
    if (body.name) updateData.name = sanitizeString(body.name);
    if (body.shortDescription) {
      updateData.shortDescription = sanitizeString(body.shortDescription);
    }
    if (body.description) updateData.description = sanitizeRichHtml(body.description);
    if (body.benefits) updateData.benefits = sanitizeRichHtml(body.benefits);
    if (body.usage) updateData.usage = sanitizeRichHtml(body.usage);

    const product = await Product.findByIdAndUpdate(
      params.id,
      { $set: updateData },
      { new: true }
    );
    if (!product) throw new AppError('Product not found', 404);

    await logAdminAction({
      admin: admin!,
      action: 'product.update',
      entityType: 'Product',
      entityId: product._id.toString(),
      details: { name: product.name },
    });

    return apiSuccess({ product }, 'Product updated');
  }
);

export const POST = apiHandler(
  { auth: 'admin', permission: PERMISSIONS.PRODUCTS_WRITE },
  async ({ admin, params }) => {
    // Duplicate product
    const source = await Product.findById(params.id).lean();
    if (!source) throw new AppError('Product not found', 404);

    const copySlug = `${source.slug}-copy-${Date.now().toString().slice(-4)}`;
    const copy = await Product.create({
      ...source,
      _id: undefined,
      name: `${source.name} (Copy)`,
      slug: slugify(copySlug),
      status: 'draft',
      variants: source.variants.map((v) => ({
        ...v,
        _id: undefined,
        sku: `${v.sku}-${Date.now().toString().slice(-4)}`,
      })),
    });

    await logAdminAction({
      admin: admin!,
      action: 'product.duplicate',
      entityType: 'Product',
      entityId: copy._id.toString(),
      details: { sourceId: params.id },
    });

    return apiSuccess({ product: copy }, 'Product duplicated', 201);
  }
);

export const DELETE = apiHandler(
  { auth: 'admin', permission: PERMISSIONS.PRODUCTS_WRITE },
  async ({ admin, params }) => {
    const deleted = await Product.findByIdAndDelete(params.id);
    if (!deleted) throw new AppError('Product not found', 404);

    await logAdminAction({
      admin: admin!,
      action: 'product.delete',
      entityType: 'Product',
      entityId: params.id,
      details: { name: deleted.name },
    });

    return apiSuccess(null, 'Product deleted');
  }
);
