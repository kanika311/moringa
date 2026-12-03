import { apiHandler, apiSuccess } from '@/lib/api';
import { logAdminAction } from '@/lib/audit';
import { PERMISSIONS } from '@/lib/rbac';
import { parsePagination, sanitizeRichHtml, sanitizeString, slugify } from '@/lib/utils';
import { productSchema } from '@/lib/validations/product.schema';
import { Product } from '@/models/Product';
import '@/models/Category';

export const GET = apiHandler(
  { auth: 'admin', permission: PERMISSIONS.PRODUCTS_READ },
  async ({ req }) => {
    const sp = req.nextUrl.searchParams;
    const { page, limit, skip } = parsePagination(sp);
    const q = sp.get('q')?.trim();
    const status = sp.get('status');

    const query: Record<string, unknown> = {};
    if (status) query.status = status;
    if (q) {
      query.$or = [
        { name: { $regex: q, $options: 'i' } },
        { 'variants.sku': { $regex: q, $options: 'i' } },
      ];
    }

    const [items, total] = await Promise.all([
      Product.find(query)
        .populate('category', 'name slug')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(query),
    ]);

    return apiSuccess({
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  }
);

export const POST = apiHandler(
  {
    auth: 'admin',
    permission: PERMISSIONS.PRODUCTS_WRITE,
    schema: productSchema,
  },
  async ({ admin, body }) => {
    const baseSlug = slugify(body.slug || body.name);
    let slug = baseSlug;
    let counter = 1;
    while (await Product.exists({ slug })) {
      slug = `${baseSlug}-${counter++}`;
    }

    const product = await Product.create({
      ...body,
      name: sanitizeString(body.name),
      slug,
      shortDescription: sanitizeString(body.shortDescription),
      description: sanitizeRichHtml(body.description),
      benefits: body.benefits ? sanitizeRichHtml(body.benefits) : undefined,
      usage: body.usage ? sanitizeRichHtml(body.usage) : undefined,
      ingredients: body.ingredients ? sanitizeString(body.ingredients) : undefined,
    });

    await logAdminAction({
      admin: admin!,
      action: 'product.create',
      entityType: 'Product',
      entityId: product._id.toString(),
      details: { name: product.name, slug: product.slug },
    });

    return apiSuccess({ product }, 'Product created', 201);
  }
);
