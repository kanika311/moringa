import { parse } from 'csv-parse/sync';
import { z } from 'zod';
import { apiHandler, apiSuccess, AppError } from '@/lib/api';
import { logAdminAction } from '@/lib/audit';
import { PERMISSIONS } from '@/lib/rbac';
import { slugify } from '@/lib/utils';
import { Category } from '@/models/Category';
import { Product } from '@/models/Product';

const bulkCsvSchema = z.object({
  csv: z.string().min(10, 'CSV content is required'),
});

export const POST = apiHandler(
  {
    auth: 'admin',
    permission: PERMISSIONS.PRODUCTS_WRITE,
    schema: bulkCsvSchema,
  },
  async ({ admin, body }) => {
    const records = parse(body.csv, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    }) as Array<Record<string, string>>;

    if (!records.length) {
      throw new AppError('CSV file has no rows', 400);
    }

    const categories = await Category.find().lean();
    const catBySlug = new Map(categories.map((c) => [c.slug.toLowerCase(), c._id]));
    const defaultCatId = categories[0]?._id;
    if (!defaultCatId) {
      throw new AppError('Create at least one category before bulk importing products', 400);
    }

    let createdCount = 0;
    const errors: string[] = [];

    for (let i = 0; i < records.length; i++) {
      const row = records[i];
      try {
        const name = row.name || row.Name;
        if (!name) {
          errors.push(`Row ${i + 2}: missing name`);
          continue;
        }
        const catKey = (row.categorySlug || row.category || '').toLowerCase();
        const categoryId = catBySlug.get(catKey) || defaultCatId;
        const baseSlug = slugify(row.slug || name);
        const slug = (await Product.exists({ slug: baseSlug }))
          ? `${baseSlug}-${Date.now().toString().slice(-4)}-${i}`
          : baseSlug;

        await Product.create({
          name,
          slug,
          shortDescription: row.shortDescription || `${name} - 100% Pure Organic Moringa`,
          description: row.description || `<p>${name} sourced from certified organic moringa farms.</p>`,
          category: categoryId,
          tags: (row.tags || 'moringa,organic').split(',').map((t) => t.trim()),
          images: row.imageUrl
            ? [{ url: row.imageUrl, alt: name, order: 0 }]
            : [{ url: '/images/placeholder-product.svg', alt: name, order: 0 }],
          variants: [
            {
              name: row.variantName || '250g Pack',
              sku: (row.sku || `MRG-CSV-${Date.now()}-${i}`).toUpperCase(),
              weightGrams: Number(row.weightGrams || 250),
              mrp: Number(row.mrp || 499),
              price: Number(row.price || 399),
              stock: Number(row.stock || 50),
              lowStockThreshold: Number(row.lowStockThreshold || 10),
              bv: Number(row.bv || 200),
              pv: Number(row.pv || 20),
              isActive: true,
            },
          ],
          status: row.status === 'draft' ? 'draft' : 'published',
          mlmEligible: row.mlmEligible !== 'false',
          gstRate: Number(row.gstRate || 5),
        });
        createdCount += 1;
      } catch (err) {
        errors.push(`Row ${i + 2}: ${err instanceof Error ? err.message : 'Invalid row'}`);
      }
    }

    await logAdminAction({
      admin: admin!,
      action: 'product.bulk_csv',
      entityType: 'Product',
      details: { createdCount, errorCount: errors.length },
    });

    return apiSuccess({ createdCount, errors }, `Imported ${createdCount} products`);
  }
);
